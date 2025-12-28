import React from 'react';
import { View } from 'react-native';

interface SegmentedProgressBarProps {
  segments: number; // total number of blocks
  filledSegments: number; // how many are filled
  height?: number;
  gap?: number; // space between segments
  filledColor?: string;
  emptyColor?: string;
  emptyBorderColor?: string;
}

const SegmentedProgressBar: React.FC<SegmentedProgressBarProps> = ({
  segments,
  filledSegments,
  height = 10,
  gap = 2,
  filledColor = '#3b82f6',
  emptyColor = '#eee',
  emptyBorderColor = '#CCC',
}) => {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      {Array.from({ length: segments }).map((_, idx) => {
        const isFilled = idx < filledSegments;

        return (
          <View
            key={idx}
            style={{
              flex: 1,
              height,
              marginLeft: idx === 0 ? 0 : gap,
              backgroundColor: isFilled ? filledColor : emptyColor,
              borderRadius: height / 2,
              borderWidth: isFilled ? 0 : 3,
              borderColor: isFilled ? 'transparent' : emptyBorderColor,
            }}
          />
        );
      })}
    </View>
  );
};

export default SegmentedProgressBar;
