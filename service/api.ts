// services/invoiceService.ts
import axios from "axios";
import { auth } from "./firebase";
import { getUserToken } from "../hooks/authHelper";
import { Alert } from 'react-native';
import { Buffer } from "buffer";


// Configure axios with better defaults
const apiClient = axios.create({
  baseURL: "https://api2-n7gbvladja-uc.a.run.app",
  timeout: 30000, // 30 seconds
});
const testApi = axios.create({
  baseURL: "http://127.0.0.1:5001/jelly-labs/us-central1/api2",
  timeout: 30000, // 30 seconds
});

interface ContactInfo {
  Name: string;
  Email: string;
  address: string;
  Country: string;
  number: string;
}

// Add request interceptor for logging
apiClient.interceptors.request.use(
  (config) => {
    console.log('🚀 API Request:', {
      url: config.url,
      method: config.method,
      hasAuth: !!config.headers.Authorization
    });
    return config;
  },
  (error) => {
    console.log('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for logging
apiClient.interceptors.response.use(
  (response) => {
    console.log('✅ API Response:', {
      status: response.status,
      url: response.config.url,
      contentType: response.headers['content-type']
    });
    return response;
  },
  (error) => {
    console.log('❌ API Error:', {
      status: error.response?.status,
      statusText: error.response?.statusText,
      url: error.config?.url,
      message: error.message,
      responseData: error.response?.data
    });
    return Promise.reject(error);
  }
);

export async function invoiceCreate(data: any) {
  try {
    console.log('📝 Starting invoice creation...');

    const user = auth.currentUser;
    if (!user) {
      throw new Error("User not authenticated");
    }

    const token = await getUserToken();
    if (!token) {
      throw new Error("No authentication token available");
    }

    console.log('🔑 Token obtained, making request...');

    // Request JSON response from your mobile endpoint
    const response = await apiClient.post(
      "/invoice_create_mobile",
      data,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    );

    // console.log('📄 Response received:', response.data);
    return response.data;

  } catch (error: any) {
    // console.error("❌ Invoice create error:", error);

    // Better error handling
    if (error.response?.status === 401) {
      throw new Error("Authentication failed. Please log in again.");
    } else if (error.response?.status === 409) {
      throw new Error("Invoice number already exists. Please use a different number.");
    } else if (error.response?.status === 500) {
      throw new Error("Server error occurred. Please try again.");
    } else if (error.message?.includes('timeout')) {
      throw new Error("Request timed out. Please check your connection and try again.");
    } else if (error.message?.includes('Network Error') || error.message?.includes('Network request failed')) {
      throw new Error("Network error. Please check your internet connection.");
    } else if (error.message?.includes('Sharing is not available')) {
      throw new Error("Cannot share files on this device.");
    } else {
      throw new Error(error.response?.data?.error || error.message || "Failed to create invoice");
    }
  }
}
export async function estimateCreate(data: any) {
  try {
    console.log('📝 Starting estimate creation...');

    const user = auth.currentUser;
    if (!user) {
      throw new Error("User not authenticated");
    }

    const token = await getUserToken();
    if (!token) {
      throw new Error("No authentication token available");
    }

    console.log('🔑 Token obtained, making request...');

    // Request JSON response from your mobile endpoint
    const response = await apiClient.post(
      "/estimate_create_mobile",
      data,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    );

    // console.log('📄 Response received:', response.data);
    return response.data;

  } catch (error: any) {
    console.log("❌ Estimate create error:", error);

    // Better error handling
    if (error.response?.status === 401) {
      throw new Error("Authentication failed. Please log in again.");
    } else if (error.response?.status === 409) {
      throw new Error("Invoice number already exists. Please use a different number.");
    } else if (error.response?.status === 500) {
      throw new Error("Server error occurred. Please try again.");
    } else if (error.message?.includes('timeout')) {
      throw new Error("Request timed out. Please check your connection and try again.");
    } else if (error.message?.includes('Network Error') || error.message?.includes('Network request failed')) {
      throw new Error("Network error. Please check your internet connection.");
    } else if (error.message?.includes('Sharing is not available')) {
      throw new Error("Cannot share files on this device.");
    } else {
      throw new Error(error.response?.data?.error || error.message || "Failed to create estimate");
    }
  }
}
// Alternative function if you want direct PDF download (if your backend supports it)
// export async function invoiceCreateDirectPDF(data: any) {
//   try {
//     console.log('📝 Creating invoice with direct PDF download...');

//     const user = auth.currentUser;
//     if (!user) {
//       throw new Error("User not authenticated");
//     }

//     const token = await getUserToken();
//     if (!token) {
//       throw new Error("No authentication token available");
//     }

//     // Request PDF directly from backend
//     const response = await apiClient.post(
//       "/api/invoices?format=pdf", // Request PDF format
//       data,
//       {
//         headers: {
//           Authorization: `Bearer ${token}`,
//           'Content-Type': 'application/json',
//         },
//         responseType: "arraybuffer", // For binary PDF data
//       }
//     );

//     // Convert ArrayBuffer to base64
//     const uint8Array = new Uint8Array(response.data);
//     const base64Data = btoa(String.fromCharCode.apply(null, Array.from(uint8Array)));

//     // Save PDF to device
//     const fileName = `invoice-${data.invoiceNo || Date.now()}.pdf`;
//     const filePath = `${FileSystem.documentDirectory}${fileName}`;

//     await FileSystem.writeAsStringAsync(filePath, base64Data, {
//       encoding: FileSystem.EncodingType.Base64,
//     });

//     // Share the file
//     await Sharing.shareAsync(filePath);

//     return {
//       success: true,
//       filePath: filePath
//     };

//   } catch (error: any) {
//     //console.error("❌ Direct PDF create error:", error);
//     throw error;
//   }
// }

// Keep your existing functions but with better error handling
export async function invoiceList(limit = 10, lastCreatedAt?: string) {
  try {
    const user = auth.currentUser;
    if (!user) {
      console.log("⛔ No authenticated user found. Skipping fetch.");
      return { invoices: [], stats: {}, nextPageCursor: null, hasMore: false };
    }

    const token = await getUserToken();
    if (!token) {
      console.log("⛔ No authentication token available. Skipping fetch.");
      return { invoices: [], stats: {}, nextPageCursor: null, hasMore: false };
    }

    console.log("🔑 Fetching invoice list...");

    // Build query params for pagination
    const params: Record<string, any> = { limit };
    if (lastCreatedAt) params.lastCreatedAt = lastCreatedAt;

    console.log("📄 Fetching invoices with cursor:", lastCreatedAt);

    // Fetch paginated invoices
    const response = await apiClient.get("/invoices", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      params,
    });

    const data = response.data;
    return {
      invoices: data.invoices || [],
      stats: data.stats || {},
      nextPageCursor: data.nextPageCursor || null,
      hasMore: data.hasMore || false,
    };
  } catch (error: any) {
    console.error("⚠️ API error details:", error.response?.data || error.message);

    if (error.response?.status === 401) {
      throw new Error("Authentication failed. Please log in again.");
    }

    throw new Error(
      error.response?.data?.error || error.message || "Failed to fetch invoices"
    );
  }
}
export async function estimateList(limit = 10, lastCreatedAt?: string) {
  try {
    const user = auth.currentUser;
    if (!user) {
      console.log("⛔ No authenticated user found. Skipping fetch.");
      return { estimates: [], nextPageCursor: null, hasMore: false };
    }

    const token = await getUserToken();
    if (!token) {
      console.log("⛔ No authentication token available. Skipping fetch.");
      return { estimates: [], nextPageCursor: null, hasMore: false };
    }

    console.log("🔑 Fetching estimate list...");

    // Build query params for pagination
    const params: Record<string, any> = { limit };
    if (lastCreatedAt) params.lastCreatedAt = lastCreatedAt;

    console.log("📄 Fetching estimates with cursor:", lastCreatedAt);

    // Fetch paginated estimates
    const response = await apiClient.get("/estimates", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      params,
    });

    const data = response.data;
    return {
      estimates: data.estimates || [],
      nextPageCursor: data.nextPageCursor || null,
      hasMore: data.hasMore || false,
    };
  } catch (error: any) {
    console.error("⚠️ API error details:", error.response?.data || error.message);

    if (error.response?.status === 401) {
      throw new Error("Authentication failed. Please log in again.");
    }

    throw new Error(
      error.response?.data?.error || error.message || "Failed to fetch estimates"
    );
  }
}
export async function invoiceDetail(id: string) {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error("User not authenticated");

    const token = await getUserToken();
    if (!token) return null;

    const response = await apiClient.get(`/invoices/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
      responseType: "arraybuffer", // binary data
    });

    // 🔥 GET the custom header here
    const invoiceNo = response.headers["x-invoice-no"];

    // Convert to Base64
    const base64 = Buffer.from(response.data, "binary").toString("base64");
    const pdfUrl = `data:application/pdf;base64,${base64}`;

    return { pdfUrl, invoiceNo }; // return both
  } catch (error: any) {
    if (error.response?.status === 401) throw new Error("Authentication failed. Please log in again.");
    if (error.response?.status === 404) throw new Error("Invoice not found.");
    throw new Error(error.response?.data?.error || error.message || "Failed to fetch invoice details");
  }
}


export async function estimatesDetail(id: string) {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error("User not authenticated");

    const token = await getUserToken();
    if (!token) return null;

    const response = await apiClient.get(`/estimates/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
      responseType: "arraybuffer", // binary data
    });

    const estimateNo = response.headers["x-invoice-no"];

    const base64 = Buffer.from(response.data, "binary").toString("base64");
    const pdfUrl = `data:application/pdf;base64,${base64}`;

    return { pdfUrl, estimateNo };
  } catch (error: any) {
    //console.error("❌ Invoice detail error:", error);

    if (error.response?.status === 401) {
      throw new Error("Authentication failed. Please log in again.");
    } else if (error.response?.status === 404) {
      throw new Error("Estimate not found.");
    } else {
      throw new Error(error.response?.data?.error || error.message || "Failed to fetch estimates details");
    }
  }
}
// export async function invoiceUpdate(id: string, data: any) {
//   try {
//     const user = auth.currentUser;
//     if (!user) throw new Error("User not authenticated");

//     const token = await getUserToken();
//     console.log("🔑 Updating invoice ID:", id);

//     const response = await apiClient.put(`/invoices/${id}`, data, {
//       headers: {
//         Authorization: `Bearer ${token}`,
//       },
//     });

//     return response.data;
//   } catch (error: any) {
//     console.error("❌ Invoice update error:", error);

//     if (error.response?.status === 401) {
//       throw new Error("Authentication failed. Please log in again.");
//     } else if (error.response?.status === 404) {
//       throw new Error("Invoice not found.");
//     } else {
//       throw new Error(error.response?.data?.error || error.message || "Failed to update invoice");
//     }
//   }
// }
export async function userCreate(data: any) {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error("User not authenticated");

    const token = await getUserToken();
    console.log("🔑 Creating user...");

    const response = await apiClient.post("/create-user", data, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error: any) {
    //console.error("❌ User create error:", error);
    if (error.response?.status === 401) {
      throw new Error("Authentication failed. Please log in again.");
    } else {
      throw new Error(error.response?.data?.error || error.message || "Failed to create user");
    }
  }
}
export async function userData() {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error("User not authenticated");

    const token = await getUserToken();
    console.log("🔑 Fetching user data...");

    const response = await apiClient.get("/usersData", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error: any) {
    //console.error("❌ User data error:", error);

    if (error.response?.status === 401) {
      throw new Error("Authentication failed. Please log in again.");
    } else {
      throw new Error(error.response?.data?.error || error.message || "Failed to fetch user data");
    }
  }
}
export async function UpdateUser_companyInfo(companyInfo: any) {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error("User not authenticated");

    const token = await getUserToken();
    console.log("🔑 Updating user company info...");

    const response = await apiClient.post("/UpdateUser_companyInfo", { companyInfo }, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error: any) {
    //console.error("❌ User company info update error:", error);

    if (error.response?.status === 401) {
      throw new Error("Authentication failed. Please log in again.");
    } else {
      throw new Error(error.response?.data?.error || error.message || "Failed to update user company info");
    }
  }
}
export async function UpdateUser_defaultCurrency(defaultCurrency: any) {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error("User not authenticated");

    const token = await getUserToken();
    console.log("🔑 Updating user default currency...");

    const response = await apiClient.post("/UpdateUser_defaultCurrency", { defaultCurrency }, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error: any) {
    //console.error("❌ User default currency update error:", error);

    if (error.response?.status === 401) {
      throw new Error("Authentication failed. Please log in again.");
    } else {
      throw new Error(error.response?.data?.error || error.message || "Failed to update user default currency");
    }
  }
}
export async function UpdateUser_taxRate(taxRate: any) {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error("User not authenticated");

    const token = await getUserToken();
    console.log("🔑 Updating user tax rate...");

    const response = await apiClient.post("/UpdateUser_taxRate", { taxRate }, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error: any) {
    // console.error("❌ User tax rate update error:", error);

    if (error.response?.status === 401) {
      throw new Error("Authentication failed. Please log in again.");
    } else {
      throw new Error(error.response?.data?.error || error.message || "Failed to update user tax rate");
    }
  }
}
export async function UpdateInvoice(id: string, updateData: any) {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error("User not authenticated");

    const token = await getUserToken();
    console.log("🔑 Updating user tax rate...");

    const response = await apiClient.put(`/invoices_mobile/${id}`, updateData, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;

  } catch (error: any) {
    //console.error("❌ User tax rate update error:", error);

    if (error.response?.status === 401) {
      throw new Error("Authentication failed. Please log in again.");
    } else {
      throw new Error(error.response?.data?.error || error.message || "Failed to update user tax rate");
    }
  }
}
export async function UpdateEstimate(id: string, updateData: any) {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error("User not authenticated");

    const token = await getUserToken();
    console.log("🔑 Updating user tax rate...");

    const response = await apiClient.put(`/estimates_mobile/${id}`, updateData, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;

  } catch (error: any) {
    //console.error("❌ User tax rate update error:", error);

    if (error.response?.status === 401) {
      throw new Error("Authentication failed. Please log in again.");
    } else {
      throw new Error(error.response?.data?.error || error.message || "Failed to update user tax rate");
    }
  }
}
export async function markInvoicePayed(id: string) {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error("User not authenticated");

    const token = await getUserToken();
    console.log("🔑 Updating user mark invoice paid...");

    const response = await apiClient.put(
      `/invocie_mark_paid/${id}`,
      {}, // empty body for PUT
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (error: any) {
    //console.error("❌ Mark invoice payed error:", error);

    if (error.response?.status === 401) {
      throw new Error("Authentication failed. Please log in again.");
    } else {
      throw new Error(error.response?.data?.error || error.message || "Failed to mark invoice payed");
    }
  }
}
export async function downloadInvoice(id: string) {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error("User not authenticated");

    const token = await getUserToken();
    const downloadUrl = `https://api2-n7gbvladja-uc.a.run.app/invoice_download/${id}`;

    // Step 1: Check response headers first
    const headResp = await fetch(downloadUrl, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    // If server returned JSON -> it means error
    const contentType = headResp.headers.get("content-type");

    if (contentType?.includes("application/json")) {
      const errorJson = await headResp.json();
      throw new Error(errorJson.error || "Failed to download invoice");
    }

    return headResp;
  } catch (error: any) {
    // console.error("❌ Invoice download error:", error);
    throw new Error(error.message || "Failed to download invoice");
  }
}
export async function GetInvoiceData() {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error("User not authenticated");
    const token = await getUserToken();
    if (!token) {
      console.log("⛔ No authentication token available. Skipping fetch.");
      return { invoices: [], stats: {}, nextPageCursor: null, hasMore: false };
    }
    const response = await apiClient.get("/usersData", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error: any) {
    if (error.response?.status === 401) {
      throw new Error("Authentication failed. Please log in again.");
    } else {
      throw new Error(error.response?.data?.error || error.message || "Failed to fetch user data");
    }
  }
}
export async function SetInvoiceData(fromTo: ContactInfo, logo: string, taxName: string, taxPercentage: number) {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error("User not authenticated");
    const token = await getUserToken();
    const response = await apiClient.post("/invoiceData", {
      from: fromTo,
      logo: logo,
      taxName: taxName,
      taxRate: taxPercentage,
    }, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error: any) {
    if (error.response?.status === 401) {
      throw new Error("Authentication failed. Please log in again.");
    } else {
      throw new Error(error.response?.data?.error || error.message || "Failed to fetch user data");
    }
  }
}
export async function UpdateUserData(companyInfo: ContactInfo, taxRate: number, defaultCurrency: string) {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error("User not authenticated");
    const token = await getUserToken();
    const response = await apiClient.post("/UpdateUser_preferences", {
      from: companyInfo,
      taxRate: taxRate,
      Currency: defaultCurrency,
    }, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error: any) {
    if (error.response?.status === 401) {
      throw new Error("Authentication failed. Please log in again.");
    } else {
      throw new Error(error.response?.data?.error || error.message || "Failed to update user data");
    }
  }
}
// Check limit
export async function CheckLimit(type: string) {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error("User not authenticated");
    const token = await getUserToken();
    const response = await apiClient.get(`/CheckLimit/${type}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error: any) {
    if (error.response?.status === 401) {
      throw new Error("Authentication failed. Please log in again.");
    } else {
      throw new Error(error.response?.data?.error || error.message || "Failed to check limit");
    }
  }
}
// Update invoice downloaded
export async function UpdateInvoiceDownloaded() {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error("User not authenticated");

    const token = await getUserToken();

    // ✅ Correct Axios structure: (url, data, config)
    const response = await apiClient.put(
      `/Update_invoiceDownloaded`,
      {}, // no body data
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  } catch (error: any) {
    if (error.response?.status === 401) {
      throw new Error("Authentication failed. Please log in again.");
    } else {
      throw new Error(
        error.response?.data?.error ||
        error.message ||
        "Failed to update invoice downloaded"
      );
    }
  }
}
// Update estimate downloaded
export async function UpdateEstimateDownloaded() {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error("User not authenticated");
    const token = await getUserToken();
    const response = await apiClient.put(`/Update_EstimateDownloaded`, {}, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error: any) {
    if (error.response?.status === 401) {
      throw new Error("Authentication failed. Please log in again.");
    } else {
      throw new Error(error.response?.data?.error || error.message || "Failed to update estimate downloaded");
    }
  }
}

export async function InvoiceDatas(type: string, id: string) {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error("User not authenticated");
    const token = await getUserToken();
    const response = await apiClient.get(`/InvoiceData/${type}/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error: any) {
    if (error.response?.status === 401) {
      throw new Error("Authentication failed. Please log in again.");
    } else {
      throw new Error(error.response?.data?.error || error.message || `Failed to get ${type} data`);
    }
  }
}