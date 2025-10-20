// API Configuration
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// API Response Types
interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  token?: string;
  user?: User;
  error?: string;
  submissionId?: number;
  submission?: any; 
  submissions?: any[];
  files?: any[];
  chat?: any;
  chats?: any[];
  messages?: any[];
  chatMessage?: any;  // Changed from 'message' to avoid conflict
  botResponse?: any;  
}

interface User {
  id: number;
  email: string;
  name?: string;
  created_at?: string;
  last_login?: string;
}

// Helper function to get auth token
const getAuthToken = (): string | null => {
  return localStorage.getItem('token');
};

// Helper function to handle API errors
const handleApiError = (error: any): ApiResponse => {
  console.error('API Error:', error);
  return {
    success: false,
    message: error.message || 'Network error. Please check if the backend server is running.',
    error: error.toString()
  };
};

// API Methods
export const api = {
  // Health Check
  async healthCheck(): Promise<ApiResponse> {
    try {
      const response = await fetch(`${API_URL}/api/health`);
      const data = await response.json();
      return { success: response.ok, ...data };
    } catch (error) {
      return handleApiError(error);
    }
  },

  // Signup
  async signup(email: string, password: string, name?: string): Promise<ApiResponse> {
    try {
      const response = await fetch(`${API_URL}/api/auth/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password, name }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        return {
          success: false,
          message: data.message || 'Signup failed',
        };
      }
      
      return data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  // Login
  async login(email: string, password: string): Promise<ApiResponse> {
    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        return {
          success: false,
          message: data.message || 'Login failed',
        };
      }
      
      return data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  // Get Profile
  async getProfile(): Promise<ApiResponse> {
    try {
      const token = getAuthToken();
      
      if (!token) {
        return {
          success: false,
          message: 'No authentication token found',
        };
      }
      
      const response = await fetch(`${API_URL}/api/auth/profile`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        return {
          success: false,
          message: data.message || 'Failed to fetch profile',
        };
      }
      
      return data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  // Update Profile
  async updateProfile(name: string): Promise<ApiResponse> {
    try {
      const token = getAuthToken();
      
      if (!token) {
        return {
          success: false,
          message: 'No authentication token found',
        };
      }
      
      const response = await fetch(`${API_URL}/api/auth/profile`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        return {
          success: false,
          message: data.message || 'Failed to update profile',
        };
      }
      
      return data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  // Change Password
  async changePassword(currentPassword: string, newPassword: string): Promise<ApiResponse> {
    try {
      const token = getAuthToken();
      
      if (!token) {
        return {
          success: false,
          message: 'No authentication token found',
        };
      }
      
      const response = await fetch(`${API_URL}/api/auth/change-password`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        return {
          success: false,
          message: data.message || 'Failed to change password',
        };
      }
      
      return data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  // Logout
  async logout(): Promise<ApiResponse> {
    try {
      const token = getAuthToken();
      
      if (token) {
        await fetch(`${API_URL}/api/auth/logout`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
      }
      
      // Clear local storage
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      return {
        success: true,
        message: 'Logged out successfully',
      };
    } catch (error) {
      // Even if API call fails, clear local storage
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      return {
        success: true,
        message: 'Logged out successfully',
      };
    }
  },

  // Forgot Password
  async forgotPassword(email: string): Promise<ApiResponse> {
    try {
      const response = await fetch(`${API_URL}/api/auth/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });
      
      const data = await response.json();
      return data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  // Verify Reset Token
  async verifyResetToken(token: string, email: string): Promise<ApiResponse> {
    try {
      const response = await fetch(`${API_URL}/api/auth/verify-reset-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token, email }),
      });
      
      const data = await response.json();
      return data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  // Reset Password
  async resetPassword(token: string, email: string, newPassword: string): Promise<ApiResponse> {
    try {
      const response = await fetch(`${API_URL}/api/auth/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token, email, newPassword }),
      });
      
      const data = await response.json();
      return data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  // Submit Trial Form with Files
  async submitTrial(formData: FormData): Promise<ApiResponse> {
    try {
      const token = getAuthToken();
      
      if (!token) {
        return {
          success: false,
          message: 'No authentication token found',
        };
      }
      
      const response = await fetch(`${API_URL}/api/trial/submit`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });
      
      const data = await response.json();
      return data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  // Update trial submission
  async updateTrialSubmission(formData: FormData): Promise<ApiResponse> {
    try {
      const token = getAuthToken();
      
      if (!token) {
        return {
          success: false,
          message: 'No authentication token found',
        };
      }
      
      const response = await fetch(`${API_URL}/api/trial/update`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });
      
      const data = await response.json();
      return data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  // Get User's Trial Submissions
  async getTrialSubmissions(): Promise<ApiResponse> {
    try {
      const token = getAuthToken();
      
      if (!token) {
        return {
          success: false,
          message: 'No authentication token found',
        };
      }
      
      const response = await fetch(`${API_URL}/api/trial/submissions`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      const data = await response.json();
      return data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  // Get User's Latest Trial Submission
  async getLatestTrialSubmission(): Promise<ApiResponse> {
    try {
      const token = getAuthToken();
      
      if (!token) {
        return {
          success: false,
          message: 'No authentication token found',
        };
      }
      
      const response = await fetch(`${API_URL}/api/trial/latest`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      const data = await response.json();
      return data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  // Delete uploaded file
  async deleteTrialFile(fileId: number): Promise<ApiResponse> {
    try {
      const token = getAuthToken();
      
      if (!token) {
        return {
          success: false,
          message: 'No authentication token found',
        };
      }
      
      const response = await fetch(`${API_URL}/api/trial/files/${fileId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      const data = await response.json();
      return data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  // Get file download URL
  getFileViewUrl(fileId: number): string {
    const token = getAuthToken();
    return `${API_URL}/api/trial/files/${fileId}/view?token=${token}`;
  },

  // ============ WHATSAPP CHAT APIs ============
  
  // Initialize or get existing WhatsApp chat
  async initWhatsAppChat(chatName?: string): Promise<ApiResponse> {
    try {
      const token = getAuthToken();
      
      if (!token) {
        return {
          success: false,
          message: 'No authentication token found',
        };
      }
      
      const response = await fetch(`${API_URL}/api/whatsapp/chat/init`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ chatName }),
      });
      
      const data = await response.json();
      return data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  // Send a WhatsApp message
  async sendWhatsAppMessage(
    chatId: number, 
    messageText: string, 
    senderType: 'user' | 'bot', 
    senderName?: string
  ): Promise<ApiResponse> {
    try {
      const token = getAuthToken();
      
      if (!token) {
        return {
          success: false,
          message: 'No authentication token found',
        };
      }
      
      const response = await fetch(`${API_URL}/api/whatsapp/message/send`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ chatId, messageText, senderType, senderName }),
      });
      
      const data = await response.json();
      return data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  // Get all messages from a specific chat
  async getChatMessages(chatId: number): Promise<ApiResponse> {
    try {
      const token = getAuthToken();
      
      if (!token) {
        return {
          success: false,
          message: 'No authentication token found',
        };
      }
      
      const response = await fetch(`${API_URL}/api/whatsapp/chat/${chatId}/messages`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      const data = await response.json();
      return data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  // Get all chats for the current user
  async getUserChats(): Promise<ApiResponse> {
    try {
      const token = getAuthToken();
      
      if (!token) {
        return {
          success: false,
          message: 'No authentication token found',
        };
      }
      
      const response = await fetch(`${API_URL}/api/whatsapp/chats`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      const data = await response.json();
      return data;
    } catch (error) {
      return handleApiError(error);
    }
  },
};

// Auth Helper Functions
export const auth = {
  isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  },

  getUser(): User | null {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch {
        return null;
      }
    }
    return null;
  },

  setAuth(token: string, user: User): void {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  },

  clearAuth(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
};

export const clearWhatsAppChat = async (chatId: number) => {
  const token = localStorage.getItem('token');
  
  if (!token) {
    throw new Error('No authentication token found');
  }

  const response = await fetch(`${API_URL}/api/whatsapp/chat/${chatId}/clear`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Failed to clear chat');
  }

  return data;
};

// Export WhatsApp functions separately for easier imports
export const { initWhatsAppChat, sendWhatsAppMessage, getChatMessages, getUserChats } = api;