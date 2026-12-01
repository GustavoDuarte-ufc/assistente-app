import { useEffect } from 'react';
import * as Network from 'expo-network';
import { sincronizarAgenda } from '../services/sharedMedicationSync';
// Montar somente no ambiente autenticado. Não executa em segundo plano.
export function useSharedMedicationSync(ctx,token,onResult,onError){
 const {usuarioId,idosoId,papel}=ctx||{};
 useEffect(()=>{if(!usuarioId||!idosoId||!papel||!token)return;let ativo=true,ocupado=false;
 const executar=async()=>{if(!ativo||ocupado)return;ocupado=true;try{const rede=await Network.getNetworkStateAsync();if(ativo&&rede.isConnected&&rede.isInternetReachable!==false){const r=await sincronizarAgenda({usuarioId,idosoId,papel},token,()=>ativo);if(ativo)onResult?.(r);}}catch(e){if(ativo)onError?.(e);}finally{ocupado=false;}};
 const sub=Network.addNetworkStateListener(executar);const timer=setInterval(executar,30000);executar();return()=>{ativo=false;sub.remove();clearInterval(timer);};
 },[usuarioId,idosoId,papel,token,onResult,onError]);
}
