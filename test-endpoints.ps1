Write-Host "🧪 Testing Todo Application API" -ForegroundColor Cyan
Write-Host "=============================================="

$baseUrl = "http://localhost:3000"
$apiVersion = "v1"
$fullApiPath = "/api/$apiVersion"

Write-Host "`n📊 Configuration:" -ForegroundColor Yellow
Write-Host "   Base URL: $baseUrl"
Write-Host "   API Base: $baseUrl$fullApiPath"

# Test credentials
$testEmail = "test@example.com"
$testUsername = "testuser"
$testPassword = "Password123"

Write-Host "`n🔐 Testing Authentication:" -ForegroundColor Green

# 1. Register
Write-Host "`n1. Registering user..." -ForegroundColor Yellow
$registerData = @{
    email = $testEmail
    username = $testUsername
    password = $testPassword
} | ConvertTo-Json

try {
    $registerResponse = Invoke-RestMethod -Uri "$baseUrl$fullApiPath/auth/register" `
        -Method POST `
        -ContentType "application/json" `
        -Body $registerData
    
    if ($registerResponse.success) {
        Write-Host "   ✅ Registration successful!" -ForegroundColor Green
        $token = $registerResponse.data.token
        Write-Host "   Token: $($token.Substring(0, 30))..." -ForegroundColor Gray
    } else {
        Write-Host "   ⚠️  Registration failed: $($registerResponse.message)" -ForegroundColor Yellow
    }
} catch {
    Write-Host "   ❌ Registration error: $($_.Exception.Message)" -ForegroundColor Red
}

# 2. Login (if registration failed)
if (!$token) {
    Write-Host "`n2. Logging in..." -ForegroundColor Yellow
    $loginData = @{
        identifier = $testEmail
        password = $testPassword
    } | ConvertTo-Json
    
    try {
        $loginResponse = Invoke-RestMethod -Uri "$baseUrl$fullApiPath/auth/login" `
            -Method POST `
            -ContentType "application/json" `
            -Body $loginData
        
        if ($loginResponse.success) {
            Write-Host "   ✅ Login successful!" -ForegroundColor Green
            $token = $loginResponse.data.token
        } else {
            Write-Host "   ❌ Login failed: $($loginResponse.message)" -ForegroundColor Red
        }
    } catch {
        Write-Host "   ❌ Login error: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# 3. Test with token
if ($token) {
    $headers = @{
        "Authorization" = "Bearer $token"
    }
    
    # 3.1 Create Category
    Write-Host "`n📁 Testing Categories:" -ForegroundColor Green
    $categoryData = @{
        name = "Work"
        description = "Work-related tasks"
        color = "#3498db"
    } | ConvertTo-Json
    
    try {
        $categoryResponse = Invoke-RestMethod -Uri "$baseUrl$fullApiPath/categories" `
            -Method POST `
            -Headers $headers `
            -ContentType "application/json" `
            -Body $categoryData
        
        if ($categoryResponse.success) {
            Write-Host "   ✅ Category created!" -ForegroundColor Green
            $categoryId = $categoryResponse.data.category.id
            Write-Host "   Category ID: $categoryId" -ForegroundColor Gray
        } else {
            Write-Host "   ❌ Category creation failed: $($categoryResponse.message)" -ForegroundColor Red
        }
    } catch {
        Write-Host "   ❌ Category error: $($_.Exception.Message)" -ForegroundColor Red
    }
    
    # 3.2 Create Task
    Write-Host "`n✅ Testing Tasks:" -ForegroundColor Green
    $taskData = @{
        title = "Complete API Development"
        description = "Finish the todo application API"
        categoryId = $categoryId
        priority = "high"
        dueDate = (Get-Date).AddDays(7).ToString("yyyy-MM-dd")
        tags = @("api", "development", "backend")
        subtasks = @("Design database", "Create entities", "Implement services", "Add controllers")
    } | ConvertTo-Json
    
    try {
        $taskResponse = Invoke-RestMethod -Uri "$baseUrl$fullApiPath/tasks" `
            -Method POST `
            -Headers $headers `
            -ContentType "application/json" `
            -Body $taskData
        
        if ($taskResponse.success) {
            Write-Host "   ✅ Task created!" -ForegroundColor Green
            $taskId = $taskResponse.data.task.id
            Write-Host "   Task ID: $taskId" -ForegroundColor Gray
        } else {
            Write-Host "   ❌ Task creation failed: $($taskResponse.message)" -ForegroundColor Red
        }
    } catch {
        Write-Host "   ❌ Task error: $($_.Exception.Message)" -ForegroundColor Red
    }
    
    # 3.3 List Tasks
    Write-Host "`n📋 Listing all tasks..." -ForegroundColor Yellow
    try {
        $tasksResponse = Invoke-RestMethod -Uri "$baseUrl$fullApiPath/tasks" `
            -Method GET `
            -Headers $headers
        
        if ($tasksResponse.success) {
            Write-Host "   ✅ Tasks retrieved!" -ForegroundColor Green
            Write-Host "   Total tasks: $($tasksResponse.count)" -ForegroundColor Gray
        } else {
            Write-Host "   ❌ Failed to get tasks: $($tasksResponse.message)" -ForegroundColor Red
        }
    } catch {
        Write-Host "   ❌ List tasks error: $($_.Exception.Message)" -ForegroundColor Red
    }
    
    # 3.4 Add Recurrence
    Write-Host "`n🔄 Testing Recurrence:" -ForegroundColor Green
    if ($taskId) {
        $recurrenceData = @{
            pattern = "weekly"
            interval = 1
            daysOfWeek = @("monday", "wednesday", "friday")
            startDate = (Get-Date).ToString("yyyy-MM-dd")
        } | ConvertTo-Json
        
        try {
            $recurrenceResponse = Invoke-RestMethod -Uri "$baseUrl$fullApiPath/tasks/$taskId/recurrence" `
                -Method POST `
                -Headers $headers `
                -ContentType "application/json" `
                -Body $recurrenceData
            
            if ($recurrenceResponse.success) {
                Write-Host "   ✅ Recurrence created!" -ForegroundColor Green
                Write-Host "   Pattern: $($recurrenceResponse.data.recurrence.pattern)" -ForegroundColor Gray
            } else {
                Write-Host "   ❌ Recurrence creation failed: $($recurrenceResponse.message)" -ForegroundColor Red
            }
        } catch {
            Write-Host "   ❌ Recurrence error: $($_.Exception.Message)" -ForegroundColor Red
        }
    }
    
    # 3.5 Mark Task Complete
    Write-Host "`n🎯 Testing Task Completion:" -ForegroundColor Green
    if ($taskId) {
        try {
            $completeResponse = Invoke-RestMethod -Uri "$baseUrl$fullApiPath/tasks/$taskId/complete" `
                -Method PATCH `
                -Headers $headers
            
            if ($completeResponse.success) {
                Write-Host "   ✅ Task marked as complete!" -ForegroundColor Green
            } else {
                Write-Host "   ❌ Task completion failed: $($completeResponse.message)" -ForegroundColor Red
            }
        } catch {
            Write-Host "   ❌ Complete task error: $($_.Exception.Message)" -ForegroundColor Red
        }
    }
}

Write-Host "`n==============================================" -ForegroundColor Cyan
Write-Host "🎉 Todo Application API Test Complete!" -ForegroundColor Green
Write-Host "Open API Docs: $baseUrl/api-docs" -ForegroundColor Cyan