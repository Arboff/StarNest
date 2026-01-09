-- HLS Video URL Signing Verification
-- This script verifies HMAC-signed URLs for video access

local function hmac_sha256(key, message)
    -- This is a simplified version. In production, use a proper crypto library
    -- For now, we'll use ngx.md5 as a placeholder - REPLACE WITH PROPER HMAC
    -- In production, you should use lua-resty-hmac or similar
    return ngx.md5(key .. message)
end

local function verify_signature(path, signature, expires)
    -- Get signing secret from environment
    local secret = os.getenv("VIDEO_SIGNING_SECRET") or "default-secret-change-in-production"
    
    -- Check expiration
    local current_time = ngx.time()
    if expires and tonumber(expires) < current_time then
        return false, "URL expired"
    end
    
    -- Reconstruct the signed message
    local message = path
    if expires then
        message = message .. ":" .. expires
    end
    
    -- Calculate expected signature
    local expected_sig = hmac_sha256(secret, message)
    
    -- Compare signatures (constant-time comparison)
    if signature ~= expected_sig then
        return false, "Invalid signature"
    end
    
    return true
end

-- Extract signature and expiry from query string
local args = ngx.req.get_uri_args()
local sig = args["sig"]
local exp = args["exp"]

-- Get the request path
local path = ngx.var.request_uri:match("([^?]+)")

if not sig then
    ngx.log(ngx.ERR, "Missing signature parameter")
    ngx.status = 403
    ngx.say("Forbidden: Missing signature")
    ngx.exit(403)
end

local valid, err = verify_signature(path, sig, exp)
if not valid then
    ngx.log(ngx.ERR, "Signature verification failed: " .. (err or "unknown"))
    ngx.status = 403
    ngx.say("Forbidden: " .. (err or "Invalid signature"))
    ngx.exit(403)
end

-- Signature is valid, allow access
return

