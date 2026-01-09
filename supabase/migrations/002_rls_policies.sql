-- Enable Row Level Security on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE media ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE banned_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_2fa_codes ENABLE ROW LEVEL SECURITY;

-- Helper function to check if user is admin
CREATE OR REPLACE FUNCTION is_admin(user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM profiles
        WHERE id = user_id AND role = 'admin' AND is_banned = false
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function to check if user is creator
CREATE OR REPLACE FUNCTION is_creator(user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM profiles
        WHERE id = user_id AND role = 'creator' AND is_banned = false
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function to check if user has active subscription
CREATE OR REPLACE FUNCTION has_active_subscription(user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM subscriptions
        WHERE user_id = has_active_subscription.user_id
        AND active = true
        AND current_period_end > NOW()
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function to get creator ID (single creator)
CREATE OR REPLACE FUNCTION get_creator_id()
RETURNS UUID AS $$
BEGIN
    RETURN (SELECT id FROM profiles WHERE role = 'creator' LIMIT 1);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- PROFILES POLICIES
-- Users can read their own profile
CREATE POLICY "Users can read own profile"
    ON profiles FOR SELECT
    USING (auth.uid() = id);

-- Users can read creator profile (public)
CREATE POLICY "Anyone can read creator profile"
    ON profiles FOR SELECT
    USING (role = 'creator' AND is_banned = false);

-- Users can read non-banned subscriber profiles (for display)
CREATE POLICY "Users can read non-banned profiles"
    ON profiles FOR SELECT
    USING (is_banned = false);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
    ON profiles FOR UPDATE
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- Admin can read all profiles
CREATE POLICY "Admin can read all profiles"
    ON profiles FOR SELECT
    USING (is_admin(auth.uid()));

-- Admin can update any profile
CREATE POLICY "Admin can update any profile"
    ON profiles FOR UPDATE
    USING (is_admin(auth.uid()));

-- POSTS POLICIES
-- Free posts are public (non-banned users)
CREATE POLICY "Free posts are public"
    ON posts FOR SELECT
    USING (
        is_paid = false
        AND status = 'published'
        AND published_at <= NOW()
        AND NOT EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND is_banned = true
        )
    );

-- Paid posts require active subscription
CREATE POLICY "Paid posts require active subscription"
    ON posts FOR SELECT
    USING (
        is_paid = true
        AND status = 'published'
        AND published_at <= NOW()
        AND (
            has_active_subscription(auth.uid())
            OR is_admin(auth.uid())
            OR is_creator(auth.uid())
        )
        AND NOT EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND is_banned = true
        )
    );

-- Creator can manage their own posts
CREATE POLICY "Creator can manage own posts"
    ON posts FOR ALL
    USING (is_creator(auth.uid()) AND creator_id = auth.uid())
    WITH CHECK (is_creator(auth.uid()) AND creator_id = auth.uid());

-- Admin can manage all posts
CREATE POLICY "Admin can manage all posts"
    ON posts FOR ALL
    USING (is_admin(auth.uid()));

-- MEDIA POLICIES
-- Media follows same access rules as posts
CREATE POLICY "Media access follows post access"
    ON media FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM posts
            WHERE posts.id = media.post_id
            AND (
                (posts.is_paid = false AND posts.status = 'published')
                OR (
                    posts.is_paid = true
                    AND (
                        has_active_subscription(auth.uid())
                        OR is_admin(auth.uid())
                        OR is_creator(auth.uid())
                    )
                )
            )
            AND NOT EXISTS (
                SELECT 1 FROM profiles
                WHERE id = auth.uid() AND is_banned = true
            )
        )
    );

-- Creator can manage media for their posts
CREATE POLICY "Creator can manage own media"
    ON media FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM posts
            WHERE posts.id = media.post_id
            AND posts.creator_id = auth.uid()
            AND is_creator(auth.uid())
        )
    );

-- Admin can manage all media
CREATE POLICY "Admin can manage all media"
    ON media FOR ALL
    USING (is_admin(auth.uid()));

-- SUBSCRIPTIONS POLICIES
-- Users can read their own subscriptions
CREATE POLICY "Users can read own subscriptions"
    ON subscriptions FOR SELECT
    USING (auth.uid() = user_id);

-- Admin can read all subscriptions
CREATE POLICY "Admin can read all subscriptions"
    ON subscriptions FOR SELECT
    USING (is_admin(auth.uid()));

-- Service role can manage subscriptions (for Stripe webhooks)
CREATE POLICY "Service role can manage subscriptions"
    ON subscriptions FOR ALL
    USING (auth.role() = 'service_role');

-- CONVERSATIONS POLICIES
-- Subscribers can read their own conversation (if subscription active)
CREATE POLICY "Subscribers can read own conversation"
    ON conversations FOR SELECT
    USING (
        subscriber_id = auth.uid()
        AND has_active_subscription(auth.uid())
        AND NOT EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND is_banned = true
        )
    );

-- Creator can read all conversations
CREATE POLICY "Creator can read all conversations"
    ON conversations FOR SELECT
    USING (is_creator(auth.uid()));

-- Admin can read all conversations
CREATE POLICY "Admin can read all conversations"
    ON conversations FOR SELECT
    USING (is_admin(auth.uid()));

-- Subscribers can create their own conversation (if subscription active)
CREATE POLICY "Subscribers can create own conversation"
    ON conversations FOR INSERT
    WITH CHECK (
        subscriber_id = auth.uid()
        AND creator_id = get_creator_id()
        AND has_active_subscription(auth.uid())
        AND NOT EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND is_banned = true
        )
    );

-- MESSAGES POLICIES
-- Subscribers can read messages in their own conversation
CREATE POLICY "Subscribers can read own messages"
    ON messages FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM conversations
            WHERE conversations.id = messages.conversation_id
            AND conversations.subscriber_id = auth.uid()
            AND has_active_subscription(auth.uid())
        )
        AND NOT EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND is_banned = true
        )
    );

-- Creator can read all messages
CREATE POLICY "Creator can read all messages"
    ON messages FOR SELECT
    USING (is_creator(auth.uid()));

-- Admin can read all messages
CREATE POLICY "Admin can read all messages"
    ON messages FOR SELECT
    USING (is_admin(auth.uid()));

-- Subscribers can send messages in their own conversation
CREATE POLICY "Subscribers can send messages"
    ON messages FOR INSERT
    WITH CHECK (
        sender_id = auth.uid()
        AND EXISTS (
            SELECT 1 FROM conversations
            WHERE conversations.id = messages.conversation_id
            AND conversations.subscriber_id = auth.uid()
            AND has_active_subscription(auth.uid())
        )
        AND NOT EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND is_banned = true
        )
    );

-- Creator can send messages in any conversation
CREATE POLICY "Creator can send messages"
    ON messages FOR INSERT
    WITH CHECK (
        sender_id = auth.uid()
        AND is_creator(auth.uid())
        AND EXISTS (
            SELECT 1 FROM conversations
            WHERE conversations.id = messages.conversation_id
            AND conversations.creator_id = auth.uid()
        )
    );

-- Users can update read_at for messages in their conversations
CREATE POLICY "Users can update read_at"
    ON messages FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM conversations
            WHERE conversations.id = messages.conversation_id
            AND (
                conversations.subscriber_id = auth.uid()
                OR (conversations.creator_id = auth.uid() AND is_creator(auth.uid()))
            )
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM conversations
            WHERE conversations.id = messages.conversation_id
            AND (
                conversations.subscriber_id = auth.uid()
                OR (conversations.creator_id = auth.uid() AND is_creator(auth.uid()))
            )
        )
    );

-- BANNED USERS POLICIES
-- Admin can read all banned users
CREATE POLICY "Admin can read banned users"
    ON banned_users FOR SELECT
    USING (is_admin(auth.uid()));

-- Admin can manage banned users
CREATE POLICY "Admin can manage banned users"
    ON banned_users FOR ALL
    USING (is_admin(auth.uid()));

-- AUDIT LOGS POLICIES
-- Admin can read all audit logs
CREATE POLICY "Admin can read audit logs"
    ON audit_logs FOR SELECT
    USING (is_admin(auth.uid()));

-- Service role can insert audit logs
CREATE POLICY "Service role can insert audit logs"
    ON audit_logs FOR INSERT
    WITH CHECK (true);

-- ADMIN 2FA CODES POLICIES
-- Admin can read their own 2FA codes
CREATE POLICY "Admin can read own 2FA codes"
    ON admin_2fa_codes FOR SELECT
    USING (admin_id = auth.uid() AND is_admin(auth.uid()));

-- Service role can manage 2FA codes
CREATE POLICY "Service role can manage 2FA codes"
    ON admin_2fa_codes FOR ALL
    USING (auth.role() = 'service_role');

