// import React from 'react';
// import { render, fireEvent, waitFor } from '@testing-library/react-native';
// import LoginScreen from '../app/index';

// describe('LoginScreen', () => {
//   it('Debe renderizar correctamente', () => {
//     const { getByPlaceholderText } = render(<LoginScreen />);
//     expect(getByPlaceholderText('Correo electrónico')).toBeTruthy();
//   });

//   it('Debe mostrar error si el correo está vacío', async () => {
//     const { getByText, getByTestId } = render(<LoginScreen />);
//     fireEvent.press(getByTestId('login-button'));
//     await waitFor(() => expect(getByText('Ingrese su correo')).toBeTruthy());
//   });
// });
