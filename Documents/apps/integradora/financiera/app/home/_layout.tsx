import { Stack } from "expo-router";

export default function AuthLayout(){


    return(
        <Stack>
            <Stack.Screen name="Home" options={{
                title:"Ingresar",
                headerShown:false
            }}/>
        </Stack>
    );
}