import React, { useState } from "react";
import {
  View,
  Button,
  Image,
  FlatList,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import SHA1 from "crypto-js/sha1";
import { StatusBar } from "expo-status-bar";

export default function App() {
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  const CLOUD_NAME = "dzoyeq3o2";
  const UPLOAD_PRESET = "CloudTestes";
  const API_KEY = "816182793996395";
  const API_SECRET = "MhUNYKuCjWvEhBc6XbfnKhNlnwg";

    // Escolher imagem
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0].uri);
    }
  };

  // Enviar imagem para o Cloudinary
  const uploadImage = async () => {
    if (!selectedImage) return Alert.alert("Escolha uma imagem primeiro!");

    try {
      setUploading(true);
      const response = await fetch(selectedImage);
      const blob = await response.blob();

      const data = new FormData();
      const publicId = `ifpe_${Date.now()}`;

      data.append("file", blob);
      data.append("upload_preset", UPLOAD_PRESET);
      data.append("public_id", publicId);
      data.append("folder", "ifpe");

      const upload = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
        {
          method: "POST",
          body: data,
        }
      );

      const result = await upload.json();

      if (result.secure_url) {
        setImages((prev) => [
          ...prev,
          { url: result.secure_url, public_id: result.public_id },
        ]);
        setSelectedImage(null);
      } else {
        Alert.alert("Erro", "Falha no upload!");
      }
    } catch (error) {
      console.log(error);
      Alert.alert("Erro", "Não foi possível enviar a imagem.");
    } finally {
      setUploading(false);
    }
  };

  // Excluir imagem do Cloudinary
  const deleteImage = async (publicId) => {
    try {
      const timestamp = Math.floor(Date.now() / 1000);
      const signature = SHA1(
        `public_id=${publicId}&timestamp=${timestamp}${API_SECRET}`
      ).toString();

      const formData = new FormData();
      formData.append("public_id", publicId);
      formData.append("signature", signature);
      formData.append("api_key", API_KEY);
      formData.append("timestamp", timestamp);

      const del = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/destroy`,
        {
          method: "POST",
          body: formData,
        }
      );

      const result = await del.json();
      if (result.result === "ok") {
        setImages((prev) => prev.filter((img) => img.public_id !== publicId));
        Alert.alert("Sucesso", "Imagem excluída!");
      } else {
        Alert.alert("Erro", "Falha ao excluir no Cloudinary!");
      }
    } catch (error) {
      console.log(error);
      Alert.alert("Erro", "Não foi possível excluir!");
    }
  };

  return (
    <View style={styles.container}>
      {/* Botão escolher imagem */}
      <TouchableOpacity style={styles.chooseBtn} onPress={pickImage}>
        <Text style={styles.btnText}>Escolher Imagem</Text>
      </TouchableOpacity>

      {/* Pré-visualização da imagem */}
      {selectedImage && (
        <Image source={{ uri: selectedImage }} style={styles.preview} />
      )}

      {/* Botão enviar */}
      <TouchableOpacity
        style={[styles.uploadBtn, uploading && { opacity: 0.6 }]}
        onPress={uploadImage}
        disabled={uploading}
      >
        <Text style={styles.btnText}>
          {uploading ? "Enviando..." : "Enviar"}
        </Text>
      </TouchableOpacity>

      {/* Lista das imagens enviadas */}
      <FlatList
        data={images}
        keyExtractor={(item) => item.public_id}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Image source={{ uri: item.url }} style={styles.thumbnail} />
            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={() => deleteImage(item.public_id)}
            >
              <Text style={styles.btnText}>Excluir</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#eef2f5",
    alignItems: "center",
    paddingVertical: 40,
  },
  chooseBtn: {
    backgroundColor: "#0077b6",
    paddingVertical: 14,
    paddingHorizontal: 35,
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  uploadBtn: {
    backgroundColor: "#00b4d8",
    paddingVertical: 14,
    paddingHorizontal: 45,
    borderRadius: 12,
    marginVertical: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  deleteBtn: {
    backgroundColor: "#e63946",
    paddingVertical: 10,
    paddingHorizontal: 22,
    borderRadius: 10,
    marginLeft: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
    elevation: 3,
  },
  btnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
    textAlign: "center",
  },
  preview: {
    width: 260,
    height: 160,
    borderRadius: 15,
    marginBottom: 15,
    borderWidth: 2,
    borderColor: "#90e0ef",
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 10,
    backgroundColor: "#ffffff",
    padding: 10,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  thumbnail: {
    width: 90,
    height: 70,
    borderRadius: 10,
  },
});