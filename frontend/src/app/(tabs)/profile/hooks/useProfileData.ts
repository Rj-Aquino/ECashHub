import { useState, useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import { mockApi, ProfileData } from '@/services/api';

export type { ProfileData } from '@/services/api';

export default function useProfileData() {
  const [data, setData] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(() => {
    setLoading(true);
    mockApi.getProfileData()
      .then((res) => {
        setData(res);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to fetch profile data:', err);
        setLoading(false);
      });
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchProfile();
    }, [fetchProfile])
  );

  return { data, loading, refetch: fetchProfile, setData };
}