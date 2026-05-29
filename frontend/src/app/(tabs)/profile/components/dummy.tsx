import React from 'react';
import {
  Pressable,
  Text,
  StyleSheet,
  View,
  DeviceEventEmitter,
} from 'react-native';
import { useRouter } from 'expo-router';

import useSmsListener from '@/app/(tabs)/transaction/hooks/useSmsListener';
import { Space } from '@/constants/tokens';

export const SMS_SIMULATED_EVENT = 'SMS_SIMULATED';

const getSimulatedSmsMessages = () => {
  const pad = (n: number) => String(n).padStart(2, '0');

  const now = new Date();
  const month = pad(now.getMonth() + 1);
  const day = pad(now.getDate());
  const year = now.getFullYear();

  let hours = now.getHours();
  const minutes = pad(now.getMinutes());

  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;

  const datetime = `${month}/${day}/${year} ${pad(hours)}:${minutes} ${ampm}`;

  return [
    {
      provider: 'GCash (2882)',
      message: `You have received PHP5,200.00 from Mariel Reyes 09181112222 on ${datetime}. Ref No 12345678.`,
      refNo: '12345678',
    },
    {
      provider: 'GCash (2882)',
      message: `You have sent PHP2,000.00 to Julius Santos 09171234567 on ${datetime}. Ref No 87654321.`,
      refNo: '87654321',
    },
    {
      provider: 'GCash (2882)',
      message: `You have sent PHP1,500.00 to Sheryl Valenzuela 09171234567 on ${datetime}. Ref No 9012345678123.`,
      refNo: '9012345678123',
    },
    {
      provider: 'GCash (2882)',
      message: `You have received PHP2,500.00 from Jonathan Santos 09189876543 on ${datetime}. Ref No 9012345678124.`,
      refNo: '9012345678124',
    },
    {
      provider: 'GCash (2882)',
      message: `You have sent PHP8,000.00 to Mariel Hernandez 09161112222 on ${datetime}. Ref No 9012345678125.`,
      refNo: '9012345678125',
    },
    {
      provider: 'GCash (2882)',
      message: `You have received PHP500.00 from Arnold Cruz 09279998888 on ${datetime}. Ref No 9012345678126.`,
      refNo: '9012345678126',
    },
  ];
};

let simulationIndex = 0;

export default function Dummy() {

  const { forceParseTestSms } = useSmsListener({
    onTransactionRecorded: () => { },
  });

  const router = useRouter();

  const handlePress = async () => {
    const smsPayloads = getSimulatedSmsMessages();

    // Cycle through messages sequentially instead of picking randomly
    const payload = smsPayloads[simulationIndex];
    simulationIndex = (simulationIndex + 1) % smsPayloads.length;

    console.log('SMS BODY:', payload.message);
    console.log('DEVICE TIME:', new Date(Date.now()).toString());

    console.log(`[Dummy] Simulating SMS: ${payload.message}`);

    await forceParseTestSms(
      payload.provider,
      payload.message,
      Date.now()
    );

    DeviceEventEmitter.emit(SMS_SIMULATED_EVENT);

    router.push('/(tabs)/home');
  };

  return __DEV__ ? (
    <View style={styles.container}>
      <Pressable style={styles.button} onPress={handlePress}>
        <Text style={styles.text}>SIMULATE SMS RECEIPT</Text>
      </Pressable>
    </View>
  ) : null;
}

const styles = StyleSheet.create({
  container: {
    marginTop: Space.xl,
    alignItems: 'center',
    width: '100%',
  },

  button: {
    backgroundColor: '#1E6FD9',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },

    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },

  text: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
    letterSpacing: 0.5,
  },
});