import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert, ActivityIndicator, Image, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { auth, firestore } from '../../firebase';
import styles from '../Estilo/styles';
import { useCarrinho } from '../Loja/Carrinho/CarrinhoItem';
import IdPerfil from './IdPerfil';
import CriarPerfil from './CriarPerfil';
import { cadastrarPerfil } from './CadastrarPerfil';

export default function Perfil({ navigation, route }) {
  const [login, setLogin] = useState(true);
  const [usuario, setUsuario] = useState(null);
  const [dadosFirestore, setDadosFirestore] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [editandoPerfil, setEditandoPerfil] = useState(false);
  const [salvandoPerfil, setSalvandoPerfil] = useState(false);
  const [mostrarSenhaEdicao, setMostrarSenhaEdicao] = useState(false);
  const { adicionarAoCarrinho } = useCarrinho();

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [telefone, setTelefone] = useState('');
  const [fotoPerfil, setFotoPerfil] = useState('');
  const [nomeEdicao, setNomeEdicao] = useState('');
  const [emailEdicao, setEmailEdicao] = useState('');
  const [telefoneEdicao, setTelefoneEdicao] = useState('');
  const [senhaEdicao, setSenhaEdicao] = useState('');

  const acaoPendente = route.params?.acaoPendente;
  const produtoSelecionado = route.params?.produtoSelecionado;
  const idCiclista = usuario ? `#${usuario.uid.slice(0, 4).toUpperCase()}` : '';
  let quilometragemTotal = Number(dadosFirestore?.quilometragemTotal);

  if (!quilometragemTotal) {
    quilometragemTotal = 0;
  }

  useEffect(() => {
    const monitor = auth.onAuthStateChanged(async (user) => {
      setUsuario(user);

      if (user) {
        if (user.email !== 'loginadmin@gmail.com') {
          const doc = await firestore.collection('Usuario').doc(user.uid).get();
          if (doc.exists) {
            setDadosFirestore(doc.data());
          }
        }
      } else {
        setDadosFirestore(null);
        setEditandoPerfil(false);
        setNome('');
        setEmail('');
        setSenha('');
        setTelefone('');
        setFotoPerfil('');
      }

      setCarregando(false);
    });

    return monitor;
  }, []);

  useEffect(() => {
    if (!usuario || !acaoPendente || !produtoSelecionado) {
      return;
    }

    if (acaoPendente === 'adicionar') {
      adicionarAoCarrinho(produtoSelecionado);
      Alert.alert('Carrinho', 'Produto adicionado ao carrinho.');
    }

    if (acaoPendente === 'comprar') {
      adicionarAoCarrinho(produtoSelecionado);
      navigation.navigate('Carrinho');
    }

    navigation.setParams({
      acaoPendente: undefined,
      produtoSelecionado: undefined,
    });
  }, [acaoPendente, adicionarAoCarrinho, navigation, produtoSelecionado, usuario]);

  const cadastrar = () => {
    if (senha.length < 8) {
      Alert.alert('Senha curta', 'A senha deve ter pelo menos 8 caracteres.');
      return;
    }

    cadastrarPerfil({ auth, firestore, nome, email, telefone, senha, fotoPerfil })
      .then(() => {
        Alert.alert('Sucesso', 'Ciclista cadastrado no BikeHub 360!');
        setNome('');
        setEmail('');
        setSenha('');
        setTelefone('');
        setFotoPerfil('');
        setLogin(true);
      })
      .catch(() => Alert.alert('Erro', 'Falha ao criar conta.'));
  };

  const entrar = () => {
    auth.signInWithEmailAndPassword(email, senha)
      .catch(() => Alert.alert('Erro', 'Login ou senha invalidos.'));
  };

  const iniciarEdicaoPerfil = () => {
    setNomeEdicao(dadosFirestore?.nome || '');
    setEmailEdicao(usuario.email || '');
    setTelefoneEdicao(dadosFirestore?.telefone || '');
    setSenhaEdicao('');
    setMostrarSenhaEdicao(false);
    setEditandoPerfil(true);
  };

  const cancelarEdicaoPerfil = () => {
    setSenhaEdicao('');
    setMostrarSenhaEdicao(false);
    setEditandoPerfil(false);
  };

  const salvarEdicaoPerfil = async () => {
    if (!usuario || salvandoPerfil) {
      return;
    }

    if (senhaEdicao && senhaEdicao.length < 8) {
      Alert.alert('Senha curta', 'A senha deve ter pelo menos 8 caracteres.');
      return;
    }

    setSalvandoPerfil(true);

    try {
      const emailAtualizado = emailEdicao.trim();
      const nomeAtualizado = nomeEdicao.trim();
      const telefoneAtualizado = telefoneEdicao.trim();

      if (emailAtualizado && emailAtualizado !== usuario.email) {
        await usuario.updateEmail(emailAtualizado);
      }

      if (senhaEdicao) {
        await usuario.updatePassword(senhaEdicao);
      }

      await firestore.collection('Usuario').doc(usuario.uid).update({
        nome: nomeAtualizado,
        email: emailAtualizado,
        telefone: telefoneAtualizado,
      });

      setDadosFirestore({
        ...dadosFirestore,
        nome: nomeAtualizado,
        email: emailAtualizado,
        telefone: telefoneAtualizado,
      });
      setUsuario(auth.currentUser);
      setSenhaEdicao('');
      setMostrarSenhaEdicao(false);
      setEditandoPerfil(false);
      Alert.alert('Sucesso', 'Dados atualizados com sucesso.');
    } catch (erro) {
      Alert.alert('Erro', 'Nao foi possivel atualizar os dados. Entre novamente e tente outra vez.');
    }

    setSalvandoPerfil(false);
  };

  const alternarModo = () => {
    const proximoLogin = !login;

    setLogin(proximoLogin);
    setSenha('');

    if (proximoLogin) {
      setFotoPerfil('');
    }
  };

  const sair = () => auth.signOut();

  if (carregando) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {usuario ? (
        <View style={styles.perfilContainer}>
          <View style={styles.perfilHero}>
            <View style={styles.perfilAvatar}>
              {dadosFirestore?.fotoPerfil ? (
                <Image source={{ uri: dadosFirestore.fotoPerfil }} style={styles.perfilAvatarImagem} />
              ) : (
                <Ionicons name="person" size={34} color="#FFFFFF" />
              )}
            </View>

            <Text style={styles.perfilNomeDestaque}>
              {usuario.email === 'loginadmin@gmail.com'
                ? 'Administrador'
                : dadosFirestore?.nome || 'Ciclista BikeHub'}
            </Text>

            {usuario.email !== 'loginadmin@gmail.com' ? (
              <IdPerfil idCiclista={idCiclista} />
            ) : null}
          </View>

          <View style={styles.cardPerfil}>
            <View style={styles.perfilTituloLinha}>
              <Text style={[styles.perfilSecaoTitulo, styles.perfilSecaoTituloLinha]}>
                {usuario.email === 'loginadmin@gmail.com' ? 'Conta do Administrador' : 'Minha Conta'}
              </Text>

              {usuario.email !== 'loginadmin@gmail.com' ? (
                <TouchableOpacity
                  style={styles.perfilBotaoEditar}
                  onPress={editandoPerfil ? cancelarEdicaoPerfil : iniciarEdicaoPerfil}
                  accessibilityRole="button"
                  accessibilityLabel={editandoPerfil ? 'Cancelar edicao' : 'Editar perfil'}
                >
                  <Ionicons name={editandoPerfil ? 'close-outline' : 'create-outline'} size={22} color="#007AFF" />
                </TouchableOpacity>
              ) : null}
            </View>

            {editandoPerfil ? (
              <>
                <Text style={styles.labelInfo}>NOME:</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Nome Completo"
                  value={nomeEdicao}
                  onChangeText={setNomeEdicao}
                />

                <Text style={styles.labelInfo}>E-MAIL:</Text>
                <TextInput
                  style={styles.input}
                  placeholder="E-mail"
                  value={emailEdicao}
                  onChangeText={setEmailEdicao}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />

                <Text style={styles.labelInfo}>TELEFONE:</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Telefone"
                  value={telefoneEdicao}
                  onChangeText={setTelefoneEdicao}
                  keyboardType="phone-pad"
                />

                <Text style={styles.labelInfo}>SENHA:</Text>
                <View style={styles.inputSenhaContainer}>
                  <TextInput
                    style={styles.inputSenha}
                    placeholder="Altere a senha aqui (opcional)"
                    value={senhaEdicao}
                    onChangeText={setSenhaEdicao}
                    secureTextEntry={!mostrarSenhaEdicao}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity
                    style={styles.botaoMostrarSenha}
                    onPress={() => setMostrarSenhaEdicao(!mostrarSenhaEdicao)}
                    accessibilityRole="button"
                    accessibilityLabel={mostrarSenhaEdicao ? 'Ocultar senha' : 'Mostrar senha'}
                  >
                    <Ionicons
                      name={mostrarSenhaEdicao ? 'eye-off-outline' : 'eye-outline'}
                      size={22}
                      color="#475569"
                    />
                  </TouchableOpacity>
                </View>
                <Text style={styles.textoAjudaSenha}>  A senha deve ter pelo menos 8 caracteres.</Text>

                <View style={styles.divisor} />

                <IdPerfil idCiclista={idCiclista} variante="info" />

                <View style={styles.divisor} />

                <View style={styles.blocoInfo}>
                  <Text style={styles.labelInfo}>QUILOMETRAGEM TOTAL:</Text>
                  <Text style={styles.infoTexto}>{quilometragemTotal} km</Text>
                </View>

                <TouchableOpacity
                  style={[styles.botao, salvandoPerfil && styles.botaoDesabilitado]}
                  onPress={salvarEdicaoPerfil}
                  disabled={salvandoPerfil}
                >
                  <Text style={styles.textoBotao}>{salvandoPerfil ? 'SALVANDO...' : 'SALVAR ALTERACOES'}</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <View style={styles.blocoInfo}>
                  <Text style={styles.labelInfo}>NOME:</Text>
                  <Text style={styles.infoTexto}>
                    {usuario.email === 'loginadmin@gmail.com'
                      ? 'Administrador BikeHub'
                      : dadosFirestore?.nome || 'Nao informado'}
                  </Text>
                </View>

                <View style={styles.divisor} />

                <View style={styles.blocoInfo}>
                  <Text style={styles.labelInfo}>E-MAIL:</Text>
                  <Text style={styles.infoTexto}>{usuario.email}</Text>
                </View>

                {usuario.email !== 'loginadmin@gmail.com' ? (
                  <>
                    <View style={styles.divisor} />

                    <IdPerfil idCiclista={idCiclista} variante="info" />

                    <View style={styles.divisor} />

                    <View style={styles.blocoInfo}>
                      <Text style={styles.labelInfo}>TELEFONE:</Text>
                      <Text style={styles.infoTexto}>{dadosFirestore?.telefone || 'Nao informado'}</Text>
                    </View>

                    <View style={styles.divisor} />

                    <View style={styles.blocoInfo}>
                      <Text style={styles.labelInfo}>QUILOMETRAGEM TOTAL:</Text>
                      <Text style={styles.infoTexto}>{quilometragemTotal} km</Text>
                    </View>
                  </>
                ) : null}
              </>
            )}
          </View>

          {usuario.email === 'loginadmin@gmail.com' && (
            <TouchableOpacity
              style={[styles.botao, styles.perfilBotaoAdmin]}
              onPress={() => navigation.navigate('Admin')}
            >
              <Text style={styles.textoBotao}>ACESSAR PAINEL ADMIN</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity style={[styles.botao, { backgroundColor: '#FF3B30' }]} onPress={sair}>
            <Text style={styles.textoBotao}>SAIR DA CONTA</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <CriarPerfil
          login={login}
          nome={nome}
          setNome={setNome}
          telefone={telefone}
          setTelefone={setTelefone}
          email={email}
          setEmail={setEmail}
          senha={senha}
          setSenha={setSenha}
          fotoPerfil={fotoPerfil}
          setFotoPerfil={setFotoPerfil}
          onEntrar={entrar}
          onCadastrar={cadastrar}
          onAlternarModo={alternarModo}
        />
      )}
    </ScrollView>
  );
}
