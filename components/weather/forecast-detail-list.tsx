import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';

import { palette } from '@/constants/theme';
import {
  formatDayLabel,
  formatLongDate,
  formatPercentage,
  formatTemperature,
  formatWindSpeed,
} from '@/lib/format';
import type { ForecastEntry, TemperatureUnit, WindUnit } from '@/types/app';

type ForecastDetailListProps = {
  forecast: ForecastEntry[];
  timezoneOffset: number;
  temperatureUnit: TemperatureUnit;
  windUnit: WindUnit;
};

export const ForecastDetailList = ({
  forecast,
  timezoneOffset,
  temperatureUnit,
  windUnit,
}: ForecastDetailListProps) => (
  <View style={styles.stack}>
    {forecast.map((entry, index) => (
      <Animated.View
        entering={FadeInUp.delay(index * 50).duration(300)}
        key={entry.key}
        style={styles.card}>
        <View style={styles.header}>
          <View>
            <Text style={styles.day}>
              {formatDayLabel(entry.timestamp, timezoneOffset)}
            </Text>
            <Text style={styles.date}>
              {formatLongDate(entry.timestamp, timezoneOffset)}
            </Text>
          </View>
          <Text style={styles.temperature}>
            {formatTemperature(entry.maxTemperature, temperatureUnit)}
            {'  '}
            <Text style={styles.temperatureMuted}>
              {formatTemperature(entry.minTemperature, temperatureUnit)}
            </Text>
          </Text>
        </View>
        <Text style={styles.condition}>{entry.conditionDescription}</Text>
        <View style={styles.stats}>
          <Text style={styles.stat}>
            Rain chance {formatPercentage(entry.precipitationChance)}
          </Text>
          <Text style={styles.stat}>
            Wind {formatWindSpeed(entry.windSpeed, windUnit, temperatureUnit)}
          </Text>
        </View>
      </Animated.View>
    ))}
  </View>
);

const styles = StyleSheet.create({
  stack: {
    gap: 12,
  },
  card: {
    backgroundColor: palette.panel,
    borderColor: palette.border,
    borderRadius: 24,
    borderWidth: 1,
    gap: 12,
    padding: 18,
  },
  header: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  day: {
    color: palette.text,
    fontFamily: 'SpaceMono',
    fontSize: 17,
  },
  date: {
    color: palette.textMuted,
    fontSize: 13,
    marginTop: 4,
  },
  temperature: {
    color: palette.text,
    fontFamily: 'SpaceMono',
    fontSize: 18,
    textAlign: 'right',
  },
  temperatureMuted: {
    color: palette.textMuted,
  },
  condition: {
    color: palette.text,
    fontSize: 15,
    lineHeight: 22,
  },
  stats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  stat: {
    color: palette.accentStrong,
    fontSize: 13,
    fontWeight: '600',
  },
});
