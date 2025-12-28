// __tests__/Notifications.test.tsx
import React from 'react';
import { render, screen } from '@testing-library/react-native';
import Notifications from '../src/pages/Notifications';

// Correct lazy require inside jest.mock
jest.mock('lucide-react-native', () => ({
  Bell: (props: any) => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { View } = require('react-native');
    return <View {...props} testID="bell-icon" />;
  },
}));

describe('Notifications Screen', () => {
  it('renders correctly with text and icon', () => {
    render(<Notifications />);

    expect(screen.getByText('Notifications Coming Soon')).toBeTruthy();
    expect(
      screen.getByText("We're working on bringing alerts to ensure you never miss an opportunity.")
    ).toBeTruthy();
    expect(screen.getByTestId('bell-icon')).toBeTruthy();
  });
});
