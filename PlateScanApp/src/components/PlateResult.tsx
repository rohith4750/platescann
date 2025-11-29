/**
 * Plate Detection Result Component
 */

import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {PlateDetection} from '../types';

interface PlateResultProps {
  plate: PlateDetection;
  index: number;
}

const PlateResult: React.FC<PlateResultProps> = ({plate, index}) => {
  const confidencePercent = Math.round(plate.confidence * 100);

  const getConfidenceColor = () => {
    if (confidencePercent >= 80) return '#22C55E';
    if (confidencePercent >= 60) return '#F59E0B';
    return '#EF4444';
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.indexBadge}>
          <Text style={styles.indexText}>#{index + 1}</Text>
        </View>
        <View
          style={[styles.confidenceBadge, {backgroundColor: getConfidenceColor()}]}>
          <Text style={styles.confidenceText}>{confidencePercent}%</Text>
        </View>
      </View>

      <View style={styles.plateContainer}>
        <View style={styles.plateBox}>
          <Text style={styles.plateText}>
            {plate.text || 'Unable to read'}
          </Text>
        </View>
      </View>

      <View style={styles.detailsRow}>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Position</Text>
          <Text style={styles.detailValue}>
            ({plate.bbox.x1}, {plate.bbox.y1})
          </Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Size</Text>
          <Text style={styles.detailValue}>
            {plate.bbox.x2 - plate.bbox.x1}×{plate.bbox.y2 - plate.bbox.y1}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  indexBadge: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  indexText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  confidenceBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  confidenceText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  plateContainer: {
    alignItems: 'center',
    marginBottom: 12,
  },
  plateBox: {
    backgroundColor: '#FEFCE8',
    borderWidth: 3,
    borderColor: '#1F2937',
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    minWidth: 200,
    alignItems: 'center',
  },
  plateText: {
    fontSize: 24,
    fontWeight: '900',
    color: '#1F2937',
    letterSpacing: 2,
    fontFamily: 'monospace',
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  detailItem: {
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  detailValue: {
    fontSize: 13,
    color: '#CBD5E1',
    fontWeight: '600',
  },
});

export default PlateResult;

