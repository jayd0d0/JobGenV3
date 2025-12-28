import { View, ViewProps } from 'react-native';
import { useTheme } from '../ThemeProvider';

interface MetricProps extends ViewProps {
  children?: React.ReactNode;
}

const ReportMetric: React.FC<MetricProps> = ({ children, ...rest }) => {
  const { isDark, colors } = useTheme();

  return (
    <View
      style={{
        minHeight: 60,
        marginVertical: 4,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        width: '100%',
        borderRadius: 16,
        backgroundColor: colors.card,
        padding: 20,
        shadowColor: '#000',
        shadowOpacity: isDark ? 0.3 : 0.1,
        shadowRadius: 4,
        elevation: 2,
      }}
      {...rest}>
      {children}
    </View>
  );
};

export default ReportMetric;
