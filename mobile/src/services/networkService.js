import * as Network from 'expo-network';

export async function verificarConexao() {

  const estado = await Network.getNetworkStateAsync();

  return (
    estado.isConnected === true &&
    estado.isInternetReachable !== false
  );

}
