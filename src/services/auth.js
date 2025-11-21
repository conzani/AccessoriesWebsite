import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  updateProfile,
  sendEmailVerification,
  sendPasswordResetEmail
} from 'firebase/auth';
import { auth, securityUtils } from '../config/firebase';
import apiService from './api';

class AuthService {
  constructor() {
    this.currentUser = null;
    this.authStateListeners = [];
    
    // Listen for auth state changes
    onAuthStateChanged(auth, (user) => {
      this.currentUser = user;
      this.notifyAuthStateListeners(user);
    });
  }

  // Register a new user with enhanced security
  async registerUser(userData) {
    try {
      const { email, password, name, phone } = userData;

      // Security: Check if running in secure context
      if (!securityUtils.isSecureContext()) {
        throw new Error('Registration requires a secure connection (HTTPS)');
      }

      // Validate and sanitize input
      if (!email || !password || !name || !phone) {
        throw new Error('All fields are required');
      }

      // Security validations
      const sanitizedEmail = securityUtils.sanitizeInput(email).toLowerCase();
      const sanitizedName = securityUtils.sanitizeInput(name);
      const sanitizedPhone = securityUtils.sanitizeInput(phone);

      if (!securityUtils.isValidEmail(sanitizedEmail)) {
        throw new Error('Please provide a valid email address');
      }

      if (!securityUtils.validatePassword(password)) {
        throw new Error('Password must be at least 6 characters long');
      }

      // Additional security: Rate limiting check (client-side)
      const lastAttempt = localStorage.getItem('lastRegisterAttempt');
      const now = Date.now();
      if (lastAttempt && (now - parseInt(lastAttempt)) < 5000) {
        throw new Error('Please wait before attempting registration again');
      }
      localStorage.setItem('lastRegisterAttempt', now.toString());

      // Send plain password - backend will hash it properly
      const apiResponse = await apiService.registerUser({
        email: sanitizedEmail,
        password: password, // Send plain password for proper hashing
        name: sanitizedName,
        phone: sanitizedPhone
      });

      console.log('User registered successfully:', apiResponse);

      // If API registration is successful, the user is already created in Firebase
      // We can sign them in using the custom token from the API response
      if (apiResponse.customToken) {
        // Note: You'll need to implement signInWithCustomToken if you want immediate login
        // For now, we'll return the success response
        return {
          success: true,
          user: apiResponse.user,
          message: 'Registration successful! Please sign in with your credentials.'
        };
      }

      return {
        success: true,
        user: apiResponse.user,
        message: 'Registration successful!'
      };

    } catch (error) {
      console.error('Registration error:', error);
      throw new Error(error.message || 'Registration failed');
    }
  }

  // Sign in user with Firestore users table (not Firebase Auth)
  async signInUser(email, password) {
    try {
      // Send plain password - backend will hash and compare properly
      const response = await apiService.loginUser({ email, password: password });
      return {
        success: true,
        user: response.user,
        message: response.message || 'Login successful!'
      };
    } catch (error) {
      console.error('Sign in error:', error);
      // Show friendly error messages
      if (error.message && error.message.toLowerCase().includes('invalid')) {
        throw new Error('Invalid email or password.');
      } else if (error.message && error.message.toLowerCase().includes('required')) {
        throw new Error('Email and password are required.');
      } else {
        throw new Error(error.message || 'Sign in failed');
      }
    }
  }

  // Sign out user
  async signOutUser() {
    try {
      await signOut(auth);
      return { success: true, message: 'Signed out successfully' };
    } catch (error) {
      console.error('Sign out error:', error);
      throw new Error('Sign out failed');
    }
  }

  // Get current user profile from API
  async getUserProfile() {
    try {
      if (!this.currentUser) {
        throw new Error('No user signed in');
      }

      const idToken = await this.currentUser.getIdToken();
      const profile = await apiService.getUserProfile(idToken);
      
      return profile;
    } catch (error) {
      console.error('Get profile error:', error);
      throw error;
    }
  }

  // Update user profile
  async updateUserProfile(profileData) {
    try {
      if (!this.currentUser) {
        throw new Error('No user signed in');
      }

      const idToken = await this.currentUser.getIdToken();
      
      // Update profile in your API
      const updatedProfile = await apiService.updateUserProfile(idToken, profileData);

      // Update Firebase profile if name changed
      if (profileData.name && profileData.name !== this.currentUser.displayName) {
        await updateProfile(this.currentUser, {
          displayName: profileData.name
        });
      }

      return updatedProfile;
    } catch (error) {
      console.error('Update profile error:', error);
      throw error;
    }
  }

  // Get current Firebase ID token
  async getIdToken() {
    if (!this.currentUser) {
      throw new Error('No user signed in');
    }
    return await this.currentUser.getIdToken();
  }

  // Check if user is signed in
  isSignedIn() {
    return !!this.currentUser;
  }

  // Get current user info
  getCurrentUser() {
    return this.currentUser;
  }

  // Add auth state listener
  addAuthStateListener(listener) {
    this.authStateListeners.push(listener);
    // Call immediately with current state
    listener(this.currentUser);
  }

  // Remove auth state listener
  removeAuthStateListener(listener) {
    this.authStateListeners = this.authStateListeners.filter(l => l !== listener);
  }

  // Notify all auth state listeners
  notifyAuthStateListeners(user) {
    this.authStateListeners.forEach(listener => listener(user));
  }

  // Validate email format
  validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Validate password strength
  validatePassword(password) {
    return password && password.length >= 6;
  }

  // Validate phone number (basic validation)
  validatePhone(phone) {
    const phoneRegex = /^\+?[\d\s\-\(\)]{10,}$/;
    return phoneRegex.test(phone);
  }
}

// Create and export a singleton instance
const authService = new AuthService();
export default authService;
