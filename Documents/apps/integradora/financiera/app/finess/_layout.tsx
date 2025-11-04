import { DefaultTheme, ThemeProvider } from "@react-navigation/native";
import { Stack } from "expo-router";

export default function AuthLayout(){


    return(
    <ThemeProvider value={DefaultTheme}>
      <Stack screenOptions={{title: 'finanzas'}}><Stack.Screen name='finess' />
      </Stack>
    </ThemeProvider>
    );
}