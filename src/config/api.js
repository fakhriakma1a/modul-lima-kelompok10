// API Configuration
const BASE_URL = 'http://localhost:3000'; // Change this to your API server URL

// API Client with axios-like interface
class ApiClient {
  constructor(baseURL) {
    this.baseURL = baseURL;
  }

  async request(method, url, options = {}) {
    const { params, data, headers = {} } = options;
    
    // Build URL with query parameters
    const fullUrl = new URL(url.startsWith('http') ? url : `${this.baseURL}${url}`);
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key] !== undefined && params[key] !== null) {
          fullUrl.searchParams.append(key, params[key]);
        }
      });
    }

    const fetchOptions = {
      method: method.toUpperCase(),
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
    };

    if (data) {
      if (data instanceof FormData) {
        // Remove Content-Type for FormData to let browser set it with boundary
        delete fetchOptions.headers['Content-Type'];
        fetchOptions.body = data;
      } else {
        fetchOptions.body = JSON.stringify(data);
      }
    }

    try {
      const response = await fetch(fullUrl.toString(), fetchOptions);
      
      // Check if response is ok
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const responseData = await response.json();
        return {
          data: responseData.data || responseData,
          success: responseData.success !== false,
          message: responseData.message,
          pagination: responseData.pagination,
          status: response.status,
        };
      }
      
      return {
        data: await response.text(),
        success: true,
        status: response.status,
      };
    } catch (error) {
      // Handle network errors or parsing errors
      return {
        success: false,
        message: error.message || 'An error occurred',
        error: error,
      };
    }
  }

  async get(url, options = {}) {
    return this.request('GET', url, options);
  }

  async post(url, data, options = {}) {
    return this.request('POST', url, { ...options, data });
  }

  async put(url, data, options = {}) {
    return this.request('PUT', url, { ...options, data });
  }

  async delete(url, options = {}) {
    return this.request('DELETE', url, options);
  }
}

// Create and export the API client instance
export const apiClient = new ApiClient(BASE_URL);
export { BASE_URL };
export default apiClient;
