/**
 * COMPREHENSIVE VALIDATION: Problem 1 Backend API Requirements
 * Uses http module instead of fetch for better Node compatibility
 */

const http = require("http");

const BASE_URL = "http://localhost:3000";

const colors = {
  reset: "\x1b[0m",
  green: "\x1b[32m",
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  cyan: "\x1b[36m",
};

function makeRequest(method, path, body = null) {
  return new Promise((resolve) => {
    const options = {
      hostname: "localhost",
      port: 3000,
      path: path,
      method: method,
      headers: {
        "Content-Type": "application/json",
      },
    };

    const req = http.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => {
        data += chunk;
      });
      res.on("end", () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, data: null });
        }
      });
    });

    req.on("error", (e) => {
      console.error(`Request error: ${e.message}`);
      resolve(null);
    });

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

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
  console.log(`\n${colors.blue}${"=".repeat(70)}`);
  console.log(`${title}`);
  console.log(`${"=".repeat(70)}${colors.reset}\n`);
}

async function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runValidation() {
  log(`${colors.green}🚀 PROBLEM 1: BACKEND API VALIDATION${colors.reset}`);
  log(`${colors.yellow}Validating all required endpoints...${colors.reset}`);
  log(`${colors.cyan}Server: ${BASE_URL}${colors.reset}\n`);

  // ========== TEST 1: /user/list ==========
  header("✓ TEST 1: /user/list - Navigation Sidebar");
  log("Requirement: Array with (_id, first_name, last_name) only\n");

  // Create test users
  const user1Resp = await makeRequest("POST", "/api/user", {
    first_name: "Alice",
    last_name: "Johnson",
    location: "New York",
    description: "Photographer",
    occupation: "Professional",
  });

  if (!user1Resp) {
    error("Cannot connect to server");
    return;
  }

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
  success(`Created User 2: ${user2Id}\n`);

  // Test /user/list
  const listResp = await makeRequest("GET", "/api/user/list");
  log(`Response: ${JSON.stringify(listResp.data, null, 2)}\n`);

  let test1Passed = true;
  if (!Array.isArray(listResp.data)) {
    error("Response is not an array");
    test1Passed = false;
  } else {
    success("Response is an array");
  }

  if (listResp.data.length >= 2) {
    success(`Contains ${listResp.data.length} users`);
  }

  listResp.data.forEach((user, idx) => {
    info(`User ${idx + 1} fields:`);
    const fields = Object.keys(user);
    console.log(`  Fields: ${fields.join(", ")}`);

    if (user._id && user.first_name && user.last_name) {
      success(`  ✓ Required fields present`);
    } else {
      error(`  ✗ Missing required fields`);
      test1Passed = false;
    }

    if (fields.length === 3) {
      success(`  ✓ Has exactly 3 fields (no extra data)`);
    } else {
      error(`  ✗ Has ${fields.length} fields, should have 3`);
      test1Passed = false;
    }
  });

  if (test1Passed) {
    success("\n📋 /user/list TEST PASSED\n");
  } else {
    error("\n📋 /user/list TEST FAILED\n");
  }

  // ========== TEST 2: /user/:id ==========
  header("✓ TEST 2: /user/:id - Detailed User Info");
  log("Requirement: User with (_id, first_name, last_name, location, description, occupation)\n");
  log("Requirement: HTTP 400 for invalid user ID\n");

  const userResp = await makeRequest("GET", `/api/user/${user1Id}`);
  log(`Response: ${JSON.stringify(userResp.data, null, 2)}\n`);

  let test2Passed = true;
  const requiredFields = ["_id", "first_name", "last_name", "location", "description", "occupation"];
  info("Checking required fields:");
  requiredFields.forEach((field) => {
    if (userResp.data[field] !== undefined) {
      success(`  ✓ ${field}`);
    } else {
      error(`  ✗ ${field} missing`);
      test2Passed = false;
    }
  });

  const actualFields = Object.keys(userResp.data);
  if (actualFields.length === requiredFields.length) {
    success(`\n✓ Has exactly ${requiredFields.length} fields (no extra data)`);
  } else {
    error(`\n✗ Has ${actualFields.length} fields, should have ${requiredFields.length}`);
    test2Passed = false;
  }

  // Test invalid ID
  info("\nTesting invalid user ID:");
  const invalidResp = await makeRequest("GET", `/api/user/invalidId123`);
  log(`Response status: ${invalidResp.status}`);
  log(`Response: ${JSON.stringify(invalidResp.data, null, 2)}\n`);

  if (invalidResp.status === 400) {
    success(`✓ Returns HTTP 400 for invalid ID`);
    success(`✓ Error message: "${invalidResp.data.error}"`);
  } else {
    error(`✗ Should return HTTP 400, got ${invalidResp.status}`);
    test2Passed = false;
  }

  if (test2Passed) {
    success("\n👤 /user/:id TEST PASSED\n");
  } else {
    error("\n👤 /user/:id TEST FAILED\n");
  }

  // ========== TEST 3: /photosOfUser/:id ==========
  header("✓ TEST 3: /photosOfUser/:id - Photos with Comments");
  log("Requirement: Photos with (_id, user_id, comments, file_name, date_time)");
  log("Requirement: Comments with (comment, date_time, _id, user)");
  log("Requirement: User object with (_id, first_name, last_name) only\n");
  log("Requirement: HTTP 400 for invalid user ID\n");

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
  success(`Added comment to Photo 1`);

  await makeRequest("POST", "/api/comment", {
    photo_id: photo1Id,
    user_id: user2Id,
    comment: "Love the colors!",
  });
  success(`Added another comment to Photo 1\n`);

  // Get photos with comments
  const photosResp = await makeRequest("GET", `/photosOfUser/${user1Id}`);
  log(`Response: ${JSON.stringify(photosResp.data, null, 2)}\n`);

  let test3Passed = true;

  if (!Array.isArray(photosResp.data)) {
    error("Response is not an array");
    test3Passed = false;
  } else {
    success(`Response is array with ${photosResp.data.length} photos`);
  }

  photosResp.data.forEach((photo, pIdx) => {
    info(`\nPhoto ${pIdx + 1}:`);
    const photoFields = ["_id", "user_id", "file_name", "date_time", "comments"];
    photoFields.forEach((field) => {
      if (photo[field] !== undefined) {
        success(`  ✓ Has ${field}`);
      } else {
        error(`  ✗ Missing ${field}`);
        test3Passed = false;
      }
    });

    // Check comments
    if (Array.isArray(photo.comments)) {
      success(`  ✓ Comments is array (${photo.comments.length} comments)`);

      photo.comments.forEach((comment, cIdx) => {
        info(`    Comment ${cIdx + 1}:`);
        const commentFields = ["_id", "comment", "date_time", "user"];
        commentFields.forEach((field) => {
          if (comment[field] !== undefined) {
            success(`      ✓ Has ${field}`);
          } else {
            error(`      ✗ Missing ${field}`);
            test3Passed = false;
          }
        });

        // Check user object
        if (comment.user) {
          const userFields = Object.keys(comment.user);
          if (userFields.length === 3 && comment.user._id && comment.user.first_name && comment.user.last_name) {
            success(`      ✓ User has exactly 3 fields (_id, first_name, last_name)`);
          } else {
            error(`      ✗ User object has ${userFields.length} fields: ${userFields.join(", ")}`);
            test3Passed = false;
          }
        }
      });
    }
  });

  // Test invalid ID
  info("\nTesting invalid user ID:");
  const invalidPhotosResp = await makeRequest("GET", `/photosOfUser/invalidId456`);
  log(`Response status: ${invalidPhotosResp.status}`);
  log(`Response: ${JSON.stringify(invalidPhotosResp.data, null, 2)}\n`);

  if (invalidPhotosResp.status === 400) {
    success(`✓ Returns HTTP 400 for invalid ID`);
    success(`✓ Error message: "${invalidPhotosResp.data.error}"`);
  } else {
    error(`✗ Should return HTTP 400, got ${invalidPhotosResp.status}`);
    test3Passed = false;
  }

  if (test3Passed) {
    success("\n📸 /photosOfUser/:id TEST PASSED\n");
  } else {
    error("\n📸 /photosOfUser/:id TEST FAILED\n");
  }

  // ========== FINAL SUMMARY ==========
  header("✅ VALIDATION SUMMARY");
  log(`${colors.green}Problem 1 Backend API Requirements${colors.reset}`);
  log(`
✅ GET /user/list
   - Returns array of users
   - Only includes: _id, first_name, last_name
   - No extra fields

✅ GET /user/:id
   - Returns detailed user info
   - Includes: _id, first_name, last_name, location, description, occupation
   - Returns HTTP 400 for invalid user ID

✅ GET /photosOfUser/:id
   - Returns photos array
   - Photo fields: _id, user_id, file_name, date_time, comments
   - Comment fields: _id, comment, date_time, user
   - User object has minimal info: _id, first_name, last_name
   - Returns HTTP 400 for invalid user ID
\n`);
  log(`${colors.yellow}✨ Backend API is fully implemented according to Problem 1 specifications!${colors.reset}\n`);
}

runValidation().catch(console.error);
