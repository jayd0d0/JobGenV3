import React from 'react';
import { render, screen } from '@testing-library/react-native';
import TopNavBar from '../src/components/HomeHeader';

jest.mock('../src/assets/logo_round1.png', () => 1);

describe('TopNavBar', () => {
  it('renders correctly with logo and text', () => {
    render(<TopNavBar />);

    expect(screen.getByText('JOBGEN.AI')).toBeTruthy();

    const logo = screen.getByTestId('logo-image');
    expect(logo).toBeTruthy();
  });
});
