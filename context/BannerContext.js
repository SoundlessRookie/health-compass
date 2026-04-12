import React, { createContext, useCallback, useContext, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import Banner from '../components/ui/Banner';

const BannerContext = createContext(null);

export function BannerProvider({ children }) {
  const [banner, setBanner] = useState({ message: '', seq: 0 });

  const showBanner = useCallback((message) => {
    setBanner((b) => ({ message, seq: b.seq + 1 }));
  }, []);

  return (
    <BannerContext.Provider value={showBanner}>
      <View style={styles.root}>
        {children}
        <Banner message={banner.message} seq={banner.seq} />
      </View>
    </BannerContext.Provider>
  );
}

export const useBanner = () => useContext(BannerContext);

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
