-- HLS Video URL Signing Verification (Simplified)
-- For production, implement proper HMAC-SHA256
-- This is a basic implementation that works with OpenResty

local function verify_signature(path, signature, expires)
    -- Get signing secret from environment
    local secret = os.getenv("VIDEO_SIGNING_SECRET") or "default-secret-change-in-production"
    
    -- Check expiration
    local current_time = ngx.time()
    if expires and tonumber(expires) < current_time then
        return false, "URL expired"
    end
    
    -- For now, use a simple check (replace with proper HMAC in production)
    -- In production, you should use lua-resty-hmac or similar
    local message = path
    if expires then
        message = message .. ":" .. expires
    end
    
    -- Simple signature check (replace with proper HMAC)
    -- This is a placeholder - implement proper HMAC-SHA256
    local expected = ngx.md5(secret .. message)
    
    if signature ~= expected then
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
