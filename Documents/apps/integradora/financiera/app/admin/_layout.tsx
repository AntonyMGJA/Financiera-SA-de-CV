import { Stack } from "expo-router";

export default function AuthLayout(){


    return(
        <Stack>
            <Stack.Screen name="admin" options={{
                title:"Ingresar"
            }}/>
        </Stack>
    );
}