import { useState, useEffect } from 'react';
import { mockApi, ProfileData } from '@/services/api';

export type { ProfileData } from '@/services/api';

export default function useProfileData() {
  const [data, setData] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = (isMounted = true) => {
    setLoading(true);
    mockApi.getProfileData()
      .then((res) => {
        if (isMounted) {
          setData(res);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error('Failed to fetch profile data:', err);
        if (isMounted) setLoading(false);
      });
  };

  useEffect(() => {
    let isMounted = true;
    fetchProfile(isMounted);

    return () => {
      isMounted = false;
    };
  }, []);

  const refetch = () => {
    fetchProfile(true);
  };

  return { data, loading, refetch, setData };
}

