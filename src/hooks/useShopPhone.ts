import { useState, useEffect } from 'react';
import apiService from '@/services/api';

export const useShopPhone = () => {
  const [phoneNumber, setPhoneNumber] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchShopPhone = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await apiService.getShopInfo();
        
        if (response.success && response.data && response.data.phone) {
          // Clean the phone number (remove spaces, dashes, etc.)
          const cleanPhone = response.data.phone.replace(/[\s\-\(\)]/g, '');
          setPhoneNumber(cleanPhone);
          console.log('✅ Shop phone number loaded from database:', cleanPhone);
        } else {
          setError('No phone number found in shop settings');
          console.log('⚠️ No shop phone found in database');
          console.log('API Response:', response);
        }
      } catch (error: any) {
        console.error('❌ Error fetching shop phone:', error);
        setError(error.message || 'Failed to fetch shop phone number');
      } finally {
        setLoading(false);
      }
    };

    fetchShopPhone();
  }, []);

  return { phoneNumber, loading, error };
};
