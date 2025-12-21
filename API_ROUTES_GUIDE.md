# Photo Sharing API - Complete Routes Testing Guide

## 📋 Available Routes & Endpoints

### **1. USER ROUTES** (`/api/user`)

#### Create a new user
```bash
curl -X POST http://localhost:3000/api/user \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "John",
    "last_name": "Doe",
    "location": "New York",
    "description": "Photography enthusiast",
    "occupation": "Photographer"
  }'
```

#### Get all users (minimal list)
```bash
curl http://localhost:3000/api/user/list
```

#### Get specific user by ID
```bash
curl http://localhost:3000/api/user/{user_id}
```

---

### **2. PHOTO ROUTES** (`/api/photo`)

#### Create a new photo
```bash
curl -X POST http://localhost:3000/api/photo \
  -H "Content-Type: application/json" \
  -d '{
    "file_name": "sunset.jpg",
    "user_id": "{user_id}"
  }'
```

#### Get all photos
```bash
curl http://localhost:3000/api/photo
```

#### Get photos by specific user (with query parameter)
```bash
curl "http://localhost:3000/api/photo?user_id={user_id}"
```

#### Get photos of a user with comments (special endpoint)
```bash
curl http://localhost:3000/photosOfUser/{user_id}
```

---

### **3. COMMENT ROUTES** (`/api/comment`)

#### Add a comment to a photo
```bash
curl -X POST http://localhost:3000/api/comment \
  -H "Content-Type: application/json" \
  -d '{
    "photo_id": "{photo_id}",
    "user_id": "{user_id}",
    "comment": "Beautiful photo!"
  }'
```

#### Get all comments for a photo
```bash
curl http://localhost:3000/api/comment/{photo_id}
```

---

### **4. ROOT ENDPOINT**

#### Get API welcome message
```bash
curl http://localhost:3000/
```

---

## 🧪 Quick Test Steps (Copy & Paste)

### Step 1: Create User 1
```bash
curl -X POST http://localhost:3000/api/user -H "Content-Type: application/json" -d '{"first_name":"Alice","last_name":"Johnson","location":"NYC","description":"Photographer","occupation":"Artist"}'
```
Save the returned `_id` as `USER_1_ID`

### Step 2: Create User 2
```bash
curl -X POST http://localhost:3000/api/user -H "Content-Type: application/json" -d '{"first_name":"Bob","last_name":"Smith","location":"LA","description":"Designer","occupation":"Creative"}'
```
Save the returned `_id` as `USER_2_ID`

### Step 3: Create Photo
```bash
curl -X POST http://localhost:3000/api/photo -H "Content-Type: application/json" -d '{"file_name":"photo1.jpg","user_id":"USER_1_ID"}'
```
Save the returned `_id` as `PHOTO_ID`

### Step 4: Add Comment
```bash
curl -X POST http://localhost:3000/api/comment -H "Content-Type: application/json" -d '{"photo_id":"PHOTO_ID","user_id":"USER_2_ID","comment":"Great photo!"}'
```

### Step 5: View All Comments
```bash
curl http://localhost:3000/api/comment/PHOTO_ID
```

### Step 6: View User's Photos with Comments
```bash
curl http://localhost:3000/photosOfUser/USER_1_ID
```

---

## 📊 Data Structure

### User Object
```json
{
  "_id": "ObjectId",
  "first_name": "string",
  "last_name": "string",
  "location": "string",
  "description": "string",
  "occupation": "string"
}
```

### Photo Object
```json
{
  "_id": "ObjectId",
  "file_name": "string",
  "user_id": "ObjectId",
  "date_time": "Date",
  "comments": [
    {
      "_id": "ObjectId",
      "comment": "string",
      "date_time": "Date",
      "user_id": "ObjectId"
    }
  ]
}
```

### Comment Object
```json
{
  "_id": "ObjectId",
  "comment": "string",
  "date_time": "Date",
  "user_id": "ObjectId"
}
```

---

## 🎯 Server Status
- **Base URL**: `http://localhost:3000`
- **Status**: ✅ Running
- **Database**: ✅ MongoDB Connected
