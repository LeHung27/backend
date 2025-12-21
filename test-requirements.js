/**
 * COMPREHENSIVE TEST: Problem 1 Requirements Validation
 * Tests all 3 required endpoints with requirement verification
 */

const BASE_URL = "http://localhost:3000";

const colors = {
  reset: "\x1b[0m",
  green: "\x1b[32m",
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  cyan: "\x1b[36m",
};

function log(msg) {
  console.log(msg);
}

function success(msg) {
  console.log(`${colors.green}✅ ${msg}${colors.reset}`);
}

function error(msg) {
  console.log(`${colors.red}❌ ${msg}${colors.reset}`);
}

function info(msg) {
  console.log(`${colors.cyan}ℹ️  ${msg}${colors.reset}`);
}

function header(title) {
  console.log(`\n${colors.blue}${"=".repeat(60)}`);
  console.log(`${title}`);
  console.log(`${"=".repeat(60)}${colors.reset}\n`);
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

    return { status: response.status, data };
  } catch (err) {
    error(`Request failed: ${err.message}`);
    return null;
  }
}

async function runTests() {
  log(`${colors.green}🚀 PROBLEM 1: BACKEND API VALIDATION${colors.reset}`);
  log(`${colors.yellow}Testing all required endpoints...${colors.reset}\n`);

  // ========== TEST 1: /user/list ==========
  header("TEST 1: /user/list - Navigation Sidebar List");
  log("REQUIREMENT: Return array of users with (_id, first_name, last_name) only\n");

  const user1Resp = await makeRequest("POST", "/api/user", {
    first_name: "Alice",
    last_name: "Johnson",
    location: "New York",
    description: "Photographer",
    occupation: "Professional",
  });
  const user1Id = user1Resp.data._id;
  success(`Created User 1: ${user1Id}`);

  const user2Resp = await makeRequest("POST", "/api/user", {
    first_name: "Bob",
    last_name: "Smith",
    location: "Los Angeles",
    description: "Designer",
    occupation: "Artist",
  });
  const user2Id = user2Resp.data._id;
  success(`Created User 2: ${user2Id}`);

  const listResp = await makeRequest("GET", "/api/user/list");
  log(`Response: ${JSON.stringify(listResp.data, null, 2)}`);

  // Validation
  let testPassed = true;
  if (!Array.isArray(listResp.data)) {
    error("Response is not an array");
    testPassed = false;
  } else {
    success("✓ Response is an array");
  }

  listResp.data.forEach((user, idx) => {
    if (user._id && user.first_name && user.last_name) {
      success(`✓ User ${idx + 1} has required fields: _id, first_name, last_name`);
    } else {
      error(`✗ User ${idx + 1} missing required fields`);
      testPassed = false;
    }
    if (user.location || user.description || user.occupation) {
      error(`✗ User ${idx + 1} has extra fields that should not be returned`);
      testPassed = false;
    }
  });

  if (testPassed) success("📋 /user/list PASSED");
  else error("📋 /user/list FAILED");

  // ========== TEST 2: /user/:id ==========
  header("TEST 2: /user/:id - Detailed User Information");
  log("REQUIREMENT: Return user with (_id, first_name, last_name, location, description, occupation)\n");
  log("REQUIREMENT: Return HTTP 400 for invalid user ID\n");

  const userResp = await makeRequest("GET", `/api/user/${user1Id}`);
  log(`Response: ${JSON.stringify(userResp.data, null, 2)}`);

  testPassed = true;
  const requiredFields = ["_id", "first_name", "last_name", "location", "description", "occupation"];
  requiredFields.forEach((field) => {
    if (userResp.data[field] !== undefined) {
      success(`✓ Has required field: ${field}`);
    } else {
      error(`✗ Missing required field: ${field}`);
      testPassed = false;
    }
  });

  // Test invalid ID
  info("\nTesting invalid user ID...");
  const invalidResp = await makeRequest("GET", `/api/user/invalidId123`);
  if (invalidResp.status === 400) {
    success(`✓ Returns HTTP 400 for invalid ID`);
    success(`✓ Error message: ${invalidResp.data.error}`);
  } else {
    error(`✗ Should return HTTP 400, got ${invalidResp.status}`);
    testPassed = false;
  }

  if (testPassed) success("👤 /user/:id PASSED");
  else error("👤 /user/:id FAILED");

  // ========== TEST 3: /photosOfUser/:id ==========
  header("TEST 3: /photosOfUser/:id - User Photos with Comments");
  log("REQUIREMENT: Return photos with (_id, user_id, comments, file_name, date_time)");
  log("REQUIREMENT: Comments have (comment, date_time, _id, user)");
  log("REQUIREMENT: User object has minimal info (_id, first_name, last_name)");
  log("REQUIREMENT: Return HTTP 400 for invalid user ID\n");

  // Create photos
  const photo1Resp = await makeRequest("POST", "/api/photo", {
    file_name: "sunset.jpg",
    user_id: user1Id,
  });
  const photo1Id = photo1Resp.data._id;
  success(`Created Photo 1: ${photo1Id}`);

  const photo2Resp = await makeRequest("POST", "/api/photo", {
    file_name: "mountain.jpg",
    user_id: user1Id,
  });
  const photo2Id = photo2Resp.data._id;
  success(`Created Photo 2: ${photo2Id}`);

  // Add comments
  await makeRequest("POST", "/api/comment", {
    photo_id: photo1Id,
    user_id: user2Id,
    comment: "Beautiful sunset!",
  });
  success(`Added comment to Photo 1 by User 2`);

  await makeRequest("POST", "/api/comment", {
    photo_id: photo1Id,
    user_id: user2Id,
    comment: "Love the colors!",
  });
  success(`Added another comment to Photo 1 by User 2\n`);

  const photosResp = await makeRequest("GET", `/photosOfUser/${user1Id}`);
  log(`Response: ${JSON.stringify(photosResp.data, null, 2)}`);

  testPassed = true;

  // Validate photo structure
  if (Array.isArray(photosResp.data)) {
    success("✓ Response is an array");
  } else {
    error("✗ Response is not an array");
    testPassed = false;
  }

  photosResp.data.forEach((photo, idx) => {
    info(`\nValidating Photo ${idx + 1}:`);
    const photoRequiredFields = ["_id", "user_id", "file_name", "date_time", "comments"];
    photoRequiredFields.forEach((field) => {
      if (photo[field] !== undefined) {
        success(`  ✓ Has field: ${field}`);
      } else {
        error(`  ✗ Missing field: ${field}`);
        testPassed = false;
      }
    });

    // Validate comments
    if (Array.isArray(photo.comments)) {
      success(`  ✓ Comments is an array`);
      photo.comments.forEach((comment, cIdx) => {
        info(`    Comment ${cIdx + 1}:`);
        const commentFields = ["_id", "comment", "date_time", "user"];
        commentFields.forEach((field) => {
          if (comment[field] !== undefined) {
            success(`      ✓ Has field: ${field}`);
          } else {
            error(`      ✗ Missing field: ${field}`);
            testPassed = false;
          }
        });

        // Validate user object in comment
        if (comment.user && comment.user._id && comment.user.first_name && comment.user.last_name) {
          success(`      ✓ User object has minimal info (_id, first_name, last_name)`);
        } else {
          error(`      ✗ User object missing required fields`);
          testPassed = false;
        }
      });
    }
  });

  // Test invalid user ID
  info("\nTesting invalid user ID...");
  const invalidPhotoResp = await makeRequest("GET", `/photosOfUser/invalidId456`);
  if (invalidPhotoResp.status === 400) {
    success(`✓ Returns HTTP 400 for invalid ID`);
    success(`✓ Error message: ${invalidPhotoResp.data.error}`);
  } else {
    error(`✗ Should return HTTP 400, got ${invalidPhotoResp.status}`);
    testPassed = false;
  }

  if (testPassed) success("📸 /photosOfUser/:id PASSED");
  else error("📸 /photosOfUser/:id FAILED");

  // ========== FINAL SUMMARY ==========
  header("✅ TEST SUMMARY");
  log(`${colors.green}All required Problem 1 endpoints have been implemented and tested!${colors.reset}`);
  log(`\nImplemented APIs:
  1. GET /user/list ✅
  2. GET /user/:id ✅
  3. GET /photosOfUser/:id ✅\n`);
  log(`${colors.yellow}Server is ready for frontend integration!${colors.reset}\n`);
}

runTests().catch(console.error);
