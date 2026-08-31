const API_URL = "http://127.0.0.1:8000";

// =========================================================
// AUTHENTICATION
// =========================================================

export async function registerUser(userData) {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });

  const data = await response.json();

  if (!response.ok) {
    let message = "Registration failed.";

    if (Array.isArray(data.detail)) {
      message = data.detail
        .map((item) => item.msg || JSON.stringify(item))
        .join(", ");
    } else if (typeof data.detail === "string") {
      message = data.detail;
    }

    throw new Error(message);
  }

  return data;
}


export async function loginUser(credentials) {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });

  const data = await response.json();

  if (!response.ok) {
    let message = "Login failed.";

    if (Array.isArray(data.detail)) {
      message = data.detail
        .map((item) => item.msg || JSON.stringify(item))
        .join(", ");
    } else if (typeof data.detail === "string") {
      message = data.detail;
    }

    throw new Error(message);
  }

  return data;
}


export async function getAuthProfile(token) {
  const response = await fetch(`${API_URL}/auth/profile`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Unable to load profile.");
  }

  return data;
}


// =========================================================
// FORGOT PASSWORD - OTP
// =========================================================

export async function forgotPassword(email) {
  const response = await fetch(`${API_URL}/auth/forgot-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    let message = "Unable to send OTP.";

    if (Array.isArray(data.detail)) {
      message = data.detail
        .map((item) => item.msg || JSON.stringify(item))
        .join(", ");
    } else if (typeof data.detail === "string") {
      message = data.detail;
    }

    throw new Error(message);
  }

  return data;
}


export async function verifyOTP(email, otp) {
  const response = await fetch(`${API_URL}/auth/verify-otp`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      otp,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    let message = "Invalid OTP.";

    if (Array.isArray(data.detail)) {
      message = data.detail
        .map((item) => item.msg || JSON.stringify(item))
        .join(", ");
    } else if (typeof data.detail === "string") {
      message = data.detail;
    }

    throw new Error(message);
  }

  return data;
}


export async function resetPassword(email, otp, newPassword) {
  const response = await fetch(`${API_URL}/auth/reset-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      otp,
      new_password: newPassword,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    let message = "Unable to reset password.";

    if (Array.isArray(data.detail)) {
      message = data.detail
        .map((item) => {
          if (typeof item === "string") {
            return item;
          }

          if (item && typeof item.msg === "string") {
            return item.msg;
          }

          return JSON.stringify(item);
        })
        .join(", ");
    } else if (typeof data.detail === "string") {
      message = data.detail;
    }

    throw new Error(message);
  }

  return data;
}


// =========================================================
// CITIZEN PROFILE
// =========================================================

export async function getCitizenProfile(userId, token) {
  const response = await fetch(`${API_URL}/citizens/${userId}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Unable to load citizen profile.");
  }

  return data;
}


export async function updateCitizenProfile(
  userId,
  profileData,
  token
) {
  const response = await fetch(`${API_URL}/citizens/${userId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(profileData),
  });

  const data = await response.json();

  if (!response.ok) {
    let message = "Unable to update profile.";

    if (Array.isArray(data.detail)) {
      message = data.detail
        .map((item) => item.msg || JSON.stringify(item))
        .join(", ");
    } else if (typeof data.detail === "string") {
      message = data.detail;
    }

    throw new Error(message);
  }

  return data;
}


// =========================================================
// SERVICE REQUESTS
// =========================================================

export async function getMyRequests(token) {
  const response = await fetch(`${API_URL}/service-requests`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Unable to load service requests.");
  }

  return data;
}


export async function createServiceRequest(requestData, token) {
  const response = await fetch(`${API_URL}/service-requests`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(requestData),
  });

  const data = await response.json();

  if (!response.ok) {
    let message = "Unable to create service request.";

    if (Array.isArray(data.detail)) {
      message = data.detail
        .map((item) => item.msg || JSON.stringify(item))
        .join(", ");
    } else if (typeof data.detail === "string") {
      message = data.detail;
    }

    throw new Error(message);
  }

  return data;
}

// =========================================================
// BACKWARD COMPATIBILITY EXPORTS
// =========================================================

export async function getProfile(token) {
  return getAuthProfile(token);
}

export async function getCitizen(userId, token) {
  return getCitizenProfile(userId, token);
}

export async function updateCitizen(userId, profileData, token) {
  return updateCitizenProfile(
    userId,
    profileData,
    token
  );
}

export async function getServiceRequests(token) {
  return getMyRequests(token);
}