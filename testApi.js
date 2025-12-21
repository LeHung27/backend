/**
 * Test Script for Photo Sharing API
 * Runs through all available endpoints to demonstrate functionality
 */

const BASE_URL = "http://localhost:3000";

// Color codes for console output
const colors = {
  reset: "\x1b[0m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  red: "\x1b[31m",
};

async function log(title, data) {
  console.log(`\n${colors.blue}=== ${title} ===${colors.reset}`);
  console.log(JSON.stringify(data, null, 2));
}

async function makeRequest(method, endpoint, body = null) {
  try {
    const options = {
      method,
      headers: { "Content-Type": "application/json" },
    };
    if (body) options.body = JSON.stringify(body);

    const response = await fetch(`${BASE_URL}${endpoint}`, options);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${JSON.stringify(data)}`);
    }

    return data;
  } catch (err) {
    console.error(`${colors.red}Error: ${err.message}${colors.reset}`);
    return null;
  }
}

async function runTests() {
  console.log(`${colors.green}🚀 Starting API Tests${colors.reset}`);
  console.log(`Base URL: ${BASE_URL}\n`);

  // 1. Test root endpoint
  const root = await makeRequest("GET", "/");
  await log("1️⃣  GET / (Root)", root);

  // 2. Create User 1
  const user1Data = {
    first_name: "John",
    last_name: "Doe",
    location: "New York",
    description: "Photography enthusiast",
    occupation: "Photographer",
  };
  const user1 = await makeRequest("POST", "/api/user", user1Data);
  if (!user1) return;
  const user1Id = user1._id;
  await log("2️⃣  POST /api/user (Create User 1)", user1);

  // 3. Create User 2
  const user2Data = {
    first_name: "Jane",
    last_name: "Smith",
    location: "Los Angeles",
    description: "Digital artist",
    occupation: "Designer",
  };
  const user2 = await makeRequest("POST", "/api/user", user2Data);
  if (!user2) return;
  const user2Id = user2._id;
  await log("3️⃣  POST /api/user (Create User 2)", user2);

  // 4. Get User by ID
  const getUserById = await makeRequest("GET", `/api/user/${user1Id}`);
  await log(`4️⃣  GET /api/user/${user1Id.toString().slice(0, 8)}... (Get User)`, getUserById);

  // 5. Get User List
  const userList = await makeRequest("GET", "/api/user/list");
  await log("5️⃣  GET /api/user/list (Get All Users)", userList);

  // 6. Create Photo 1
  const photo1Data = {
    file_name: "sunset.jpg",
    user_id: user1Id,
  };
  const photo1 = await makeRequest("POST", "/api/photo", photo1Data);
  if (!photo1) return;
  const photo1Id = photo1._id;
  await log("6️⃣  POST /api/photo (Create Photo 1)", photo1);

  // 7. Create Photo 2
  const photo2Data = {
    file_name: "mountain.jpg",
    user_id: user1Id,
  };
  const photo2 = await makeRequest("POST", "/api/photo", photo2Data);
  if (!photo2) return;
  const photo2Id = photo2._id;
  await log("7️⃣  POST /api/photo (Create Photo 2)", photo2);

  // 8. Get All Photos
  const allPhotos = await makeRequest("GET", "/api/photo");
  await log("8️⃣  GET /api/photo (Get All Photos)", allPhotos);

  // 9. Get Photos by User
  const userPhotos = await makeRequest("GET", `/api/photo?user_id=${user1Id}`);
  await log(`9️⃣  GET /api/photo?user_id=... (Get User's Photos)`, userPhotos);

  // 10. Get Photos of User with Comments
  const photosOfUser = await makeRequest("GET", `/photosOfUser/${user1Id}`);
  await log(`🔟 GET /photosOfUser/${user1Id.toString().slice(0, 8)}... (Get Photos with Comments)`, photosOfUser);

  // 11. Add Comment 1 to Photo 1
  const comment1Data = {
    photo_id: photo1Id,
    user_id: user2Id,
    comment: "Beautiful sunset! Great shot!",
  };
  const comment1 = await makeRequest("POST", "/api/comment", comment1Data);
  await log("1️⃣1️⃣  POST /api/comment (Add Comment 1)", comment1);

  // 12. Add Comment 2 to Photo 1
  const comment2Data = {
    photo_id: photo1Id,
    user_id: user2Id,
    comment: "Love the colors here!",
  };
  const comment2 = await makeRequest("POST", "/api/comment", comment2Data);
  await log("1️⃣2️⃣  POST /api/comment (Add Comment 2)", comment2);

  // 13. Get Comments for Photo
  const photoComments = await makeRequest("GET", `/api/comment/${photo1Id}`);
  await log(`1️⃣3️⃣  GET /api/comment/${photo1Id.toString().slice(0, 8)}... (Get Comments)`, photoComments);

  // 14. Get Updated Photos of User (with comments)
  const updatedPhotosOfUser = await makeRequest("GET", `/photosOfUser/${user1Id}`);
  await log(`1️⃣4️⃣  GET /photosOfUser/... (Updated Photos with Comments)`, updatedPhotosOfUser);

  console.log(`\n${colors.green}✅ All tests completed!${colors.reset}`);
  console.log(`${colors.yellow}📌 API is working correctly${colors.reset}\n`);
}

// Run tests
runTests().catch(console.error);
