import React, { useEffect, useState } from 'react';

import { CareProvider } from './src/contexts/CareContext';

import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  Button
} from 'react-native';

import AppNavigator from './src/navigation/AppNavigator';

import {
  AuthProvider
} from './src/contexts/AuthContext';

import {
  inicializarBanco
} from './src/database/database';


export default function App() {

  const [pronto, setPronto] = useState(false);

  const [erro, setErro] = useState(null);


  async function prepararAplicativo() {

    try {

      setErro(null);

      await inicializarBanco();

      setPronto(true);

    } catch (erro) {

      console.error('Erro no SQLite:', erro.message);

      setErro('Não foi possível inicializar o banco de dados.');

    }

  }


  useEffect(() => {

    prepararAplicativo();

  }, []);


  if (erro) {

    return (

      <View style={styles.container}>

        <Text style={styles.texto}>
          {erro}
        </Text>

        <Button
          title="Tentar novamente"
          onPress={prepararAplicativo}
        />

      </View>

    );

  }


  if (!pronto) {

    return (

      <View style={styles.container}>

        <ActivityIndicator
          size="large"
          color="#2563EB"
        />

        <Text style={styles.texto}>
          Preparando aplicativo...
        </Text>

      </View>

    );

  }


  return (
    <AuthProvider>
        <CareProvider>
            <AppNavigator />
        </CareProvider>
    </AuthProvider>
  );

}


const styles = StyleSheet.create({

  container: {

    flex: 1,

    justifyContent: 'center',

    alignItems: 'center',

    padding: 20

  },

  texto: {

    marginVertical: 15,

    textAlign: 'center'

  }

});
