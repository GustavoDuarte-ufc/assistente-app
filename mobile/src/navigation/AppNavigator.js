
import React from 'react';

import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet
} from 'react-native';

import {
  NavigationContainer
} from '@react-navigation/native';

import {
  createNativeStackNavigator
} from '@react-navigation/native-stack';

import MedicamentoScreen from '../screens/MedicamentoScreen';

import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';

import { useAuth } from '../contexts/AuthContext';


const Stack = createNativeStackNavigator();


export default function AppNavigator() {

  const {
    autenticado,
    inicializando
  } = useAuth();


  if (inicializando) {

    return (

      <View style={styles.carregamento}>

        <ActivityIndicator
          size="large"
          color="#2563EB"
        />

        <Text style={styles.texto}>
          Carregando aplicativo...
        </Text>

      </View>

    );

  }


  return (

    <NavigationContainer>

      
    <Stack.Navigator>

      {autenticado ? (

        <>

          <Stack.Screen
            name="Home"
            component={HomeScreen}
            options={{ title: 'Minha Agenda' }}
          />

          <Stack.Screen
            name="Medicamento"
            component={MedicamentoScreen}
            options={{ title: 'Medicamento' }}
          />

        </>

      ) : (

        <>

          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="Cadastro"
            component={RegisterScreen}
            options={{ title: 'Criar conta' }}
          />

        </>

      )}

    </Stack.Navigator>


    </NavigationContainer>

  );

}


const styles = StyleSheet.create({

  carregamento: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F7FB'
  },

  texto: {
    marginTop: 15,
    color: '#64748B',
    fontSize: 16
  }

});
