import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { seedData } from '../scripts/seedData';

export const SeedButton: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSeed = async () => {
    setLoading(true);
    setMessage('');

    try {
      const success = await seedData();
      if (success) {
        setMessage('✅ Tạo dữ liệu mẫu thành công!');
      } else {
        setMessage('❌ Có lỗi xảy ra');
      }
    } catch (error: any) {
      setMessage(`❌ Lỗi: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Button
        mode="outlined"
        onPress={handleSeed}
        loading={loading}
        icon="database-plus"
        style={styles.button}
      >
        Tạo dữ liệu mẫu
      </Button>
      {message ? <Text style={styles.message}>{message}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
    alignItems: 'center',
  },
  button: {
    borderColor: '#D32F2F',
  },
  message: {
    marginTop: 8,
    fontSize: 14,
    textAlign: 'center',
  },
});
