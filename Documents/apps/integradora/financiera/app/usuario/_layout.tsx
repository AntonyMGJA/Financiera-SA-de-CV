import { DefaultTheme, ThemeProvider } from "@react-navigation/native";
import { Stack } from "expo-router";

export default function AuthLayout(){


    return(
    <ThemeProvider value={DefaultTheme}>
      <Stack>
        <Stack.Screen name='index' options={{headerShown: false }} />
      </Stack>
    </ThemeProvider>
    );
}