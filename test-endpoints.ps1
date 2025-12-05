Write-Host "🚀 Testing API Endpoints..." -ForegroundColor Cyan
Write-Host "========================================="

# Test 1: Health Check
Write-Host "`n1. Testing Health Check..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "http://localhost:3000/health" -Method GET
    Write-Host "   ✅ Health Check: $($response.status)" -ForegroundColor Green
    Write-Host "   Service: $($response.service)" -ForegroundColor Gray
} catch {
    Write-Host "   ❌ Health Check Failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 2: Register
Write-Host "`n2. Testing Registration..." -ForegroundColor Yellow
$registerData = @{
    email = "user@example.com"
    username = "testuser"
    password = "Password123"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/auth/register" `
        -Method POST `
        -ContentType "application/json" `
        -Body $registerData
    
    if ($response.success) {
        Write-Host "   ✅ Registration Successful!" -ForegroundColor Green
        Write-Host "   Message: $($response.message)" -ForegroundColor Gray
        Write-Host "   User Email: $($response.data.user.email)" -ForegroundColor Gray
        Write-Host "   Token (first 50 chars): $($response.data.token.Substring(0, [Math]::Min(50, $response.data.token.Length)))..." -ForegroundColor Gray
        
        # Save token for later use
        $script:authToken = $response.data.token
    } else {
        Write-Host "   ❌ Registration Failed: $($response.message)" -ForegroundColor Red
        if ($response.errors) {
            Write-Host "   Errors: $($response.errors -join ', ')" -ForegroundColor Red
        }
    }
} catch {
    Write-Host "   ❌ Registration Error: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $reader.BaseStream.Position = 0
        $reader.DiscardBufferedData()
        $responseBody = $reader.ReadToEnd()
        Write-Host "   Response: $responseBody" -ForegroundColor Red
    }
}

# Test 3: Login (if registration failed or to test login separately)
Write-Host "`n3. Testing Login..." -ForegroundColor Yellow
$loginData = @{
    identifier = "user@example.com"  # Can use email or username
    password = "Password123"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/auth/login" `
        -Method POST `
        -ContentType "application/json" `
        -Body $loginData
    
    if ($response.success) {
        Write-Host "   ✅ Login Successful!" -ForegroundColor Green
        Write-Host "   Message: $($response.message)" -ForegroundColor Gray
        
        if (!$script:authToken) {
            $script:authToken = $response.data.token
        }
    } else {
        Write-Host "   ❌ Login Failed: $($response.message)" -ForegroundColor Red
    }
} catch {
    Write-Host "   ❌ Login Error: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 4: Get Profile (if we have a token)
if ($script:authToken) {
    Write-Host "`n4. Testing Profile..." -ForegroundColor Yellow
    
    $headers = @{
        "Authorization" = "Bearer $script:authToken"
    }
    
    try {
        $response = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/auth/profile" `
            -Method GET `
            -Headers $headers
        
        if ($response.success) {
            Write-Host "   ✅ Profile Retrieved!" -ForegroundColor Green
            Write-Host "   Message: $($response.message)" -ForegroundColor Gray
            Write-Host "   User Email: $($response.data.user.email)" -ForegroundColor Gray
            Write-Host "   Username: $($response.data.user.username)" -ForegroundColor Gray
        } else {
            Write-Host "   ❌ Profile Failed: $($response.message)" -ForegroundColor Red
        }
    } catch {
        Write-Host "   ❌ Profile Error: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# Test 5: Test Swagger Docs
Write-Host "`n5. Testing Swagger Documentation..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000/api-docs" -Method GET -UseBasicParsing
    if ($response.StatusCode -eq 200) {
        Write-Host "   ✅ Swagger Docs Available!" -ForegroundColor Green
        Write-Host "   Open: http://localhost:3000/api-docs" -ForegroundColor Cyan
    }
} catch {
    Write-Host "   ❌ Swagger Docs Not Available: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n🎉 Testing Complete!" -ForegroundColor Green
Write-Host "========================================="