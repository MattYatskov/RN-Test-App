import { Image, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';

import { palette } from '@/constants/theme';
import { formatLastUpdated, formatTemperature } from '@/lib/format';
import { getWeatherIconUrl } from '@/lib/weather';
import type { TemperatureUnit, WeatherSnapshot } from '@/types/app';

type WeatherHeroProps = {
  snapshot: WeatherSnapshot;
  unit: TemperatureUnit;
};

export const WeatherHero = ({ snapshot, unit }: WeatherHeroProps) => (
  <Animated.View entering={FadeInUp.duration(420)} style={styles.card}>
    <View style={styles.copy}>
      <Text style={styles.location}>{snapshot.label}</Text>
      <Text style={styles.condition}>{snapshot.current.conditionDescription}</Text>
      <Text style={styles.temperature}>
        {formatTemperature(snapshot.current.temperature, unit)}
      </Text>
      <Text style={styles.feelsLike}>
        Feels like {formatTemperature(snapshot.current.feelsLike, unit)}
      </Text>
      <Text style={styles.updatedAt}>
        Updated {formatLastUpdated(snapshot.fetchedAt)}
      </Text>
    </View>
    <Image
      source={{ uri: getWeatherIconUrl(snapshot.current.iconCode) }}
      style={styles.icon}
    />
  </Animated.View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: palette.panelElevated,
    borderRadius: 30,
    borderColor: palette.border,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
    overflow: 'hidden',
    padding: 22,
  },
  copy: {
    flex: 1,
    gap: 6,
  },
  location: {
    color: palette.text,
    fontFamily: 'SpaceMono',
    fontSize: 18,
  },
  condition: {
    color: palette.textMuted,
    fontSize: 15,
    lineHeight: 22,
    maxWidth: 180,
  },
  temperature: {
    color: palette.text,
    fontFamily: 'SpaceMono',
    fontSize: 44,
    lineHeight: 52,
    marginTop: 6,
  },
  feelsLike: {
    color: palette.accentWarm,
    fontSize: 14,
    fontWeight: '600',
  },
  updatedAt: {
    color: palette.textMuted,
    fontSize: 13,
    marginTop: 10,
  },
  icon: {
    height: 108,
    marginRight: -10,
    marginTop: -8,
    width: 108,
  },
});
