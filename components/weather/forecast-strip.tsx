import { Image, ScrollView, StyleSheet, Text } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';

import { palette } from '@/constants/theme';
import { formatDayLabel, formatTemperature } from '@/lib/format';
import { getWeatherIconUrl } from '@/lib/weather';
import type { ForecastEntry, TemperatureUnit } from '@/types/app';

type ForecastStripProps = {
  forecast: ForecastEntry[];
  unit: TemperatureUnit;
  timezoneOffset: number;
};

export const ForecastStrip = ({
  forecast,
  unit,
  timezoneOffset,
}: ForecastStripProps) => (
  <ScrollView
    horizontal
    contentContainerStyle={styles.content}
    showsHorizontalScrollIndicator={false}>
    {forecast.map((entry, index) => (
      <Animated.View
        entering={FadeInRight.delay(index * 70).duration(320)}
        key={entry.key}
        style={styles.card}>
        <Text style={styles.day}>{formatDayLabel(entry.timestamp, timezoneOffset)}</Text>
        <Image
          source={{ uri: getWeatherIconUrl(entry.iconCode) }}
          style={styles.icon}
        />
        <Text style={styles.condition}>{entry.condition}</Text>
        <Text style={styles.temp}>
          {formatTemperature(entry.maxTemperature, unit)}
        </Text>
        <Text style={styles.range}>
          {formatTemperature(entry.minTemperature, unit)}
        </Text>
      </Animated.View>
    ))}
  </ScrollView>
);

const styles = StyleSheet.create({
  content: {
    gap: 12,
    paddingRight: 16,
  },
  card: {
    alignItems: 'center',
    backgroundColor: palette.panelMuted,
    borderRadius: 22,
    borderColor: palette.border,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    width: 130,
  },
  day: {
    color: palette.text,
    fontFamily: 'SpaceMono',
    fontSize: 13,
  },
  icon: {
    height: 52,
    marginVertical: 6,
    width: 52,
  },
  condition: {
    color: palette.textMuted,
    fontSize: 12,
    marginBottom: 10,
    textAlign: 'center',
  },
  temp: {
    color: palette.text,
    fontSize: 18,
    fontWeight: '700',
  },
  range: {
    color: palette.textMuted,
    fontSize: 13,
    marginTop: 4,
  },
});
