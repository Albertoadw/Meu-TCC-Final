import React from 'react';
import { Alert, Image, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import styles from '../Estilo/styles';

export default function CriarPerfil({
  login,
  nome,
  setNome,
  telefone,
  setTelefone,
  email,
  setEmail,
  senha,
  setSenha,
  fotoPerfil,
  setFotoPerfil,
  onEntrar,
  onCadastrar,
  onAlternarModo,
}) {
  const [mostrarSenha, setMostrarSenha] = React.useState(false);

  React.useEffect(() => {
    setMostrarSenha(false);
  }, [login]);

  const escolherFotoPerfil = async () => {
    const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissao.granted) {
      Alert.alert('Permissão necessária', 'Autorize o acesso à galeria para escolher sua foto de perfil.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.2,
    });

    if (!result.canceled) {
      setFotoPerfil(result.assets[0].uri);
    }
  };

  return (
    <View>
      <Text style={[styles.titulo, !login && styles.tituloCadastro]}>{login ? 'Acessar Conta' : 'Novo Cadastro'}</Text>
      {login ? (
        <Text style={styles.subtitulo}>Seja Bem-vindo ciclista</Text>
      ) : null}

      {!login ? (
        <View>
          <TouchableOpacity
            style={styles.seletorFotoPerfil}
            onPress={escolherFotoPerfil}
            accessibilityRole="button"
            accessibilityLabel={fotoPerfil ? 'Alterar foto de perfil' : 'Adicionar foto de perfil'}
          >
            {fotoPerfil ? (
              <Image source={{ uri: fotoPerfil }} style={styles.fotoPerfilCadastro} />
            ) : (
              <View style={styles.fotoPerfilPlaceholder}>
                <Ionicons name="camera" size={28} color="#007AFF" />
              </View>
            )}
            <Text style={styles.textoFotoPerfil}>
              {fotoPerfil ? 'Alterar foto de perfil' : 'Adicionar foto de perfil'}
            </Text>
          </TouchableOpacity>

          <TextInput
            style={styles.input}
            placeholder="Nome Completo"
            value={nome}
            onChangeText={setNome}
          />
          <TextInput
            style={styles.input}
            placeholder="Telefone"
            value={telefone}
            onChangeText={setTelefone}
            keyboardType="phone-pad"
          />
        </View>
      ) : null}

      <TextInput
        style={styles.input}
        placeholder="E-mail"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <View style={styles.inputSenhaContainer}>
        <TextInput
          style={styles.inputSenha}
          placeholder="Senha"
          value={senha}
          onChangeText={setSenha}
          secureTextEntry={!mostrarSenha}
          autoCapitalize="none"
          textContentType={login ? 'password' : 'newPassword'}
        />
        <TouchableOpacity
          style={styles.botaoMostrarSenha}
          onPress={() => setMostrarSenha(!mostrarSenha)}
          accessibilityRole="button"
          accessibilityLabel={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
        >
          <Ionicons
            name={mostrarSenha ? 'eye-off-outline' : 'eye-outline'}
            size={22}
            color="#475569"
          />
        </TouchableOpacity>
      </View>
      <Text style={styles.textoAjudaSenha}>A senha deve ter pelo menos 8 caracteres.</Text>

      <TouchableOpacity style={styles.botao} onPress={login ? onEntrar : onCadastrar}>
        <Text style={styles.textoBotao}>{login ? 'ENTRAR' : 'CADASTRAR'}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.buttonSecondary} onPress={onAlternarModo}>
        <Text style={styles.buttonText}>{login ? 'Criar uma conta' : 'Ja sou cadastrado'}</Text>
      </TouchableOpacity>
    </View>
  );
}
