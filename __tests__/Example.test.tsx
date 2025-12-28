import { render } from '@testing-library/react-native';
import { Text } from 'react-native';

test('renders text', () => {
  const { getByText } = render(<Text>Hello!</Text>);
  expect(getByText('Hello!')).toBeOnTheScreen();
});
