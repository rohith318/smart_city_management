const API_BASE_URL = "http://127.0.0.1:8000";


/* =========================
   COMMON API HELPERS
========================= */

function getToken() {
  return localStorage.getItem("access_token");
}


async function apiRequest(endpoint, options = {}) {
  const token = getToken();

  const headers = {
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    {
      ...options,
      headers,
    }
  );

  const contentType =
    response.headers.get("content-type") || "";

  const data = contentType.includes(
    "application/json"
  )
    ? await response.json()
    : await response.text();


  if (!response.ok) {
    let message = "Request failed";


    if (
      typeof data === "object" &&
      data !== null
    ) {

      if (typeof data.detail === "string") {
        message = data.detail;

      } else if (
        data.detail &&
        typeof data.detail === "object"
      ) {

        if (
          typeof data.detail.message === "string"
        ) {
          message = data.detail.message;

        } else if (
          typeof data.detail.error === "string"
        ) {
          message = data.detail.error;

        } else {
          message = JSON.stringify(
            data.detail
          );
        }

      } else if (
        typeof data.message === "string"
      ) {
        message = data.message;

      } else if (
        typeof data.error === "string"
      ) {
        message = data.error;
      }

    } else if (
      typeof data === "string" &&
      data.trim()
    ) {
      message = data;
    }


    throw new Error(message);
  }


  return data;
}


/* =========================
   PHASE 1 APIs
========================= */

export async function loginUser(data) {
  return apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify(data),
  });
}


export async function registerUser(data) {
  return apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
  });
}


export async function getProfile() {
  return apiRequest("/auth/profile");
}


export async function getCitizen(id) {
  return apiRequest(`/citizens/${id}`);
}


export async function updateCitizen(id, data) {
  return apiRequest(`/citizens/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}


export async function getServiceRequests() {
  return apiRequest("/service-requests");
}


export async function createServiceRequest(data) {
  return apiRequest("/service-requests", {
    method: "POST",
    body: JSON.stringify(data),
  });
}


/* =========================
   PASSWORD RESET APIs
========================= */

export async function forgotPassword(data) {
  return apiRequest("/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify(data),
  });
}


export async function verifyOTP(data) {
  return apiRequest("/auth/verify-otp", {
    method: "POST",
    body: JSON.stringify(data),
  });
}


export async function resetPassword(data) {
  return apiRequest("/auth/reset-password", {
    method: "POST",
    body: JSON.stringify(data),
  });
}


/* =========================
   COMPLAINT APIs
========================= */

export async function createComplaint(data) {
  return apiRequest("/complaints", {
    method: "POST",
    body: JSON.stringify(data),
  });
}


export async function getComplaints({
  search = "",
  status = "",
  priority = "",
} = {}) {

  const params = new URLSearchParams();


  if (search) {
    params.append("search", search);
  }


  if (status) {
    params.append("status", status);
  }


  if (priority) {
    params.append("priority", priority);
  }


  const queryString = params.toString();


  return apiRequest(
    `/complaints${
      queryString
        ? `?${queryString}`
        : ""
    }`
  );
}


export async function getComplaint(id) {
  return apiRequest(
    `/complaints/${id}`
  );
}


export async function updateComplaint(
  id,
  data
) {
  return apiRequest(
    `/complaints/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(data),
    }
  );
}


export async function deleteComplaint(id) {
  return apiRequest(
    `/complaints/${id}`,
    {
      method: "DELETE",
    }
  );
}


/* =========================
   COMPLAINT FILE UPLOAD
========================= */

export async function uploadComplaintImage(
  complaintId,
  file
) {

  const formData = new FormData();

  formData.append(
    "file",
    file
  );


  return apiRequest(
    `/complaints/upload?complaint_id=${complaintId}`,
    {
      method: "POST",
      body: formData,
    }
  );
}


/* =========================
   DEPARTMENT APIs
========================= */

export async function createDepartment(
  data
) {
  return apiRequest("/departments", {
    method: "POST",
    body: JSON.stringify(data),
  });
}


export async function getDepartments() {
  return apiRequest(
    "/departments"
  );
}


export async function updateDepartment(
  id,
  data
) {
  return apiRequest(
    `/departments/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(data),
    }
  );
}


/* =========================
   ASSIGNMENT APIs
========================= */

export async function assignComplaint(
  data
) {
  return apiRequest(
    "/complaints/assign",
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );
}


export async function getAssignedComplaints() {
  return apiRequest(
    "/complaints/assigned"
  );
}


/* =========================
   STATUS APIs
========================= */

export async function updateComplaintStatus(
  data
) {
  return apiRequest(
    "/complaints/status",
    {
      method: "PUT",
      body: JSON.stringify(data),
    }
  );
}


export async function getComplaintHistory(
  id
) {
  return apiRequest(
    `/complaints/history/${id}`
  );
}


/* =========================
   WATER ZONE APIs
========================= */

export async function createWaterZone(
  data
) {
  return apiRequest(
    "/water-zones",
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );
}


export async function getWaterZones({
  search = "",
  status = "",
} = {}) {

  const params =
    new URLSearchParams();


  if (search) {
    params.append(
      "search",
      search
    );
  }


  if (status) {
    params.append(
      "status",
      status
    );
  }


  const queryString =
    params.toString();


  return apiRequest(
    `/water-zones${
      queryString
        ? `?${queryString}`
        : ""
    }`
  );
}


export async function getWaterZone(
  id
) {
  return apiRequest(
    `/water-zones/${id}`
  );
}


export async function updateWaterZone(
  id,
  data
) {
  return apiRequest(
    `/water-zones/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(data),
    }
  );
}


export async function deleteWaterZone(
  id
) {
  return apiRequest(
    `/water-zones/${id}`,
    {
      method: "DELETE",
    }
  );
}


/* =========================
   WATER SUPPLY SCHEDULE APIs
========================= */

export async function createWaterSchedule(
  data
) {
  return apiRequest(
    "/water-schedules",
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );
}


export async function getWaterSchedules({
  supplyDate = "",
  zoneId = "",
  supplyStatus = "",
} = {}) {

  const params =
    new URLSearchParams();


  if (supplyDate) {
    params.append(
      "supply_date",
      supplyDate
    );
  }


  if (zoneId) {
    params.append(
      "zone_id",
      zoneId
    );
  }


  if (supplyStatus) {
    params.append(
      "supply_status",
      supplyStatus
    );
  }


  const queryString =
    params.toString();


  return apiRequest(
    `/water-schedules${
      queryString
        ? `?${queryString}`
        : ""
    }`
  );
}


export async function updateWaterSchedule(
  id,
  data
) {
  return apiRequest(
    `/water-schedules/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(data),
    }
  );
}


/* =========================
   WATER TANK APIs
========================= */

export async function createWaterTank(
  data
) {
  return apiRequest(
    "/water-tanks",
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );
}


export async function getWaterTanks({
  search = "",
  status = "",
} = {}) {

  const params =
    new URLSearchParams();


  if (search) {
    params.append(
      "search",
      search
    );
  }


  if (status) {
    params.append(
      "status",
      status
    );
  }


  const queryString =
    params.toString();


  return apiRequest(
    `/water-tanks${
      queryString
        ? `?${queryString}`
        : ""
    }`
  );
}


export async function getWaterTank(
  id
) {
  return apiRequest(
    `/water-tanks/${id}`
  );
}


export async function updateWaterTank(
  id,
  data
) {
  return apiRequest(
    `/water-tanks/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(data),
    }
  );
}


/* =========================
   WATER LEAKAGE APIs
========================= */

export async function createWaterLeakReport(
  data
) {
  return apiRequest(
    "/water-leak-reports",
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );
}


export async function getWaterLeakReports({
  search = "",
  status = "",
  zoneId = "",
} = {}) {

  const params =
    new URLSearchParams();


  if (search) {
    params.append(
      "search",
      search
    );
  }


  if (status) {
    params.append(
      "status",
      status
    );
  }


  if (zoneId) {
    params.append(
      "zone_id",
      zoneId
    );
  }


  const queryString =
    params.toString();


  return apiRequest(
    `/water-leak-reports${
      queryString
        ? `?${queryString}`
        : ""
    }`
  );
}


export async function updateWaterLeakReport(
  id,
  data
) {
  return apiRequest(
    `/water-leak-reports/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(data),
    }
  );
}


/* =========================
   WATER CONSUMPTION APIs
========================= */

export async function createWaterConsumption(
  data
) {
  return apiRequest(
    "/water-consumption",
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );
}


export async function getWaterConsumption({
  consumptionDate = "",
} = {}) {

  const params =
    new URLSearchParams();


  if (consumptionDate) {
    params.append(
      "consumption_date",
      consumptionDate
    );
  }


  const queryString =
    params.toString();


  return apiRequest(
    `/water-consumption${
      queryString
        ? `?${queryString}`
        : ""
    }`
  );
}


export async function getWaterConsumptionByZone(
  zoneId
) {
  return apiRequest(
    `/water-consumption/zone/${zoneId}`
  );
}