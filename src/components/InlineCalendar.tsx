import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  addMonths,
  daysInMonth,
  formatLedgerDate,
  monthYearLabel,
  parseISODate,
  toISODate,
} from '../format';
import { colors, radius } from '../theme';
import { Card } from './Card';

type Props = {
  label: string;
  value: string;
  maxDate: string;
  onChange: (date: string) => void;
};

const WEEKDAYS = [
  { label: 'S', name: 'Sunday' },
  { label: 'M', name: 'Monday' },
  { label: 'T', name: 'Tuesday' },
  { label: 'W', name: 'Wednesday' },
  { label: 'T', name: 'Thursday' },
  { label: 'F', name: 'Friday' },
  { label: 'S', name: 'Saturday' },
];

export function InlineCalendar({ label, value, maxDate, onChange }: Props) {
  const [visibleMonth, setVisibleMonth] = useState(() => `${value.slice(0, 7)}-01`);

  useEffect(() => {
    setVisibleMonth(`${value.slice(0, 7)}-01`);
  }, [value]);

  const visibleDate = parseISODate(visibleMonth);
  const firstWeekday = visibleDate.getDay();
  const numberOfDays = daysInMonth(visibleMonth);
  const slots = Array.from({ length: 42 }, (_, index) => {
    const day = index - firstWeekday + 1;
    return day >= 1 && day <= numberOfDays ? day : null;
  });
  const nextMonth = addMonths(visibleMonth, 1);
  const nextDisabled = nextMonth.slice(0, 7) > maxDate.slice(0, 7);

  return (
    <Card style={styles.card}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.monthHeader}>
        <Pressable
          accessibilityLabel="Previous month"
          accessibilityRole="button"
          onPress={() => setVisibleMonth((month) => addMonths(month, -1))}
          style={styles.monthButton}
        >
          <Text style={styles.monthButtonText}>‹</Text>
        </Pressable>
        <Text accessibilityLiveRegion="polite" style={styles.monthTitle}>
          {monthYearLabel(visibleMonth)}
        </Text>
        <Pressable
          accessibilityLabel="Next month"
          accessibilityRole="button"
          accessibilityState={{ disabled: nextDisabled }}
          disabled={nextDisabled}
          onPress={() => setVisibleMonth(nextMonth)}
          style={[styles.monthButton, nextDisabled && styles.monthButtonDisabled]}
        >
          <Text style={[styles.monthButtonText, nextDisabled && styles.monthButtonTextDisabled]}>
            ›
          </Text>
        </Pressable>
      </View>

      <View style={styles.grid}>
        {WEEKDAYS.map((weekday) => (
          <Text
            accessibilityLabel={weekday.name}
            key={weekday.name}
            style={styles.weekday}
          >
            {weekday.label}
          </Text>
        ))}
        {slots.map((day, index) => {
          if (day == null) {
            return <View key={`empty-${index}`} style={styles.dayCell} />;
          }

          const date = toISODate(
            new Date(visibleDate.getFullYear(), visibleDate.getMonth(), day),
          );
          const selected = date === value;
          const disabled = date > maxDate;

          return (
            <Pressable
              accessibilityLabel={formatLedgerDate(date)}
              accessibilityRole="button"
              accessibilityState={{ disabled, selected }}
              disabled={disabled}
              key={date}
              onPress={() => onChange(date)}
              style={[
                styles.dayCell,
                selected && styles.selectedDay,
                disabled && styles.disabledDay,
              ]}
            >
              <Text
                style={[
                  styles.dayText,
                  selected && styles.selectedDayText,
                  disabled && styles.disabledDayText,
                ]}
              >
                {day}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 8,
    padding: 12,
  },
  label: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '600',
  },
  monthHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  monthButton: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.sm,
    height: 36,
    justifyContent: 'center',
    width: 40,
  },
  monthButtonDisabled: {
    opacity: 0.35,
  },
  monthButtonText: {
    color: colors.primaryDark,
    fontSize: 22,
    fontWeight: '700',
  },
  monthButtonTextDisabled: {
    color: colors.muted,
  },
  monthTitle: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  weekday: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
    height: 28,
    lineHeight: 28,
    textAlign: 'center',
    width: '14.2857%',
  },
  dayCell: {
    alignItems: 'center',
    height: 38,
    justifyContent: 'center',
    width: '14.2857%',
  },
  selectedDay: {
    backgroundColor: colors.primary,
    borderRadius: radius.sm,
  },
  disabledDay: {
    opacity: 0.35,
  },
  dayText: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: '600',
  },
  selectedDayText: {
    color: colors.white,
  },
  disabledDayText: {
    color: colors.muted,
  },
});
