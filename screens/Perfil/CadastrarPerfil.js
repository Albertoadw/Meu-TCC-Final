import * as FileSystem from 'expo-file-system/legacy';

export async function cadastrarPerfil({ auth, firestore, nome, email, telefone, senha, fotoPerfil }) {
  const res = await auth.createUserWithEmailAndPassword(email, senha);
  let fotoPerfilFinal = fotoPerfil || '';

  if (fotoPerfilFinal && fotoPerfilFinal.startsWith('file://')) {
    const base64 = await FileSystem.readAsStringAsync(fotoPerfilFinal, {
      encoding: 'base64',
    });
    fotoPerfilFinal = `data:image/jpeg;base64,${base64}`;
  }

  await firestore.collection('Usuario').doc(res.user.uid).set({
    nome,
    email,
    telefone,
    fotoPerfil: fotoPerfilFinal,
    id: res.user.uid,
    tipo: 'ciclista',
    quilometragemTotal: 0,
  });

  return res;
}
