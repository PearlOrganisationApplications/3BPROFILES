import React, { useState, useRef, useEffect, useContext } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  Image,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Toast from "react-native-toast-message";
import { sendMessageAPI, getMessagesAPI } from "../../api/chatAPI/chatApi";
import { ThemeContext } from "../../constants/Context";
import { t } from "../../Language/translation/translatelang";

const formatDate = (isoString) => {
  const date = new Date(isoString);
  return date.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
};

const ChatBotScreen = () => {
  const [messages, setMessages] = useState([
    { id: 1, type: "bot", text: "Hello! How can we assist you today?" },
  ]);
  const [inputText, setInputText] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [senderId, setSenderId] = useState(null);
  const navigation = useNavigation();
  const scrollRef = useRef();
  const isManualScroll = useRef(false);
  const { colors } = useContext(ThemeContext);

  const loadUserIdAndMessages = async () => {
    try {
      const userData = await AsyncStorage.getItem("userInfo");
      if (userData) {
        const user = JSON.parse(userData);
        setSenderId(user._id);

        const fetchedMessages = await getMessagesAPI(user._id);
        const messagesArray = fetchedMessages.data;

        if (Array.isArray(messagesArray)) {
          const formattedMessages = messagesArray.map((msg) => ({
            id: msg._id,
            type: msg.senderId === user._id ? "user" : "bot",
            text: msg.message,
            image: msg.mediaUrl ? { uri: msg?.mediaUrl } : null,
            timestamp: msg.timestamp,
          }));

          setMessages((prev) => [
            {
              id: 1,
              type: "bot",
              text: "Hello! How can we assist you today?",
            },
            ...formattedMessages,
          ]);
        }
      }
    } catch (error) {
      console.error("Failed to load user ID or messages:", error);
    }
  };

  useEffect(() => {
    const intervalId = setInterval(() => {
      loadUserIdAndMessages();
    }, 2000);

    return () => {
      clearInterval(intervalId);
    };
  }, []);

  const sendMessage = async () => {
    if (!inputText.trim() && !selectedImage) {
      Toast.show({
        type: "info",
        text1: "Please enter a message or select an image.",
      });
      return;
    }
    if (!senderId) {
      Toast.show({
        type: "error",
        text1: "Unable to send message",
        text2: "Something went wrong. Please try again later.",
      });
      return;
    }

    const newMessage = {
      id: Date.now(),
      type: "user",
      text: inputText,
      image: selectedImage ? { uri: selectedImage.uri } : null,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, newMessage]);
    setInputText("");
    setSelectedImage(null);

    try {
      await sendMessageAPI({
        senderId,
        receiverId: "68411a77cdc05295de45af4e",
        message: inputText,
        file: selectedImage,
      });
    } catch (error) {
      console.error("Failed to send message to API");
      Toast.show({
        type: "error",
        text1: "Message not sent",
        text2: "Please check your connection and try again.",
      });
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0]);
    }
  };

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (!isManualScroll.current) {
      setTimeout(() => {
        scrollRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <View style={styles.toastWrapper}>
        <Toast />
      </View>

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        {/* Header */}
        <TouchableOpacity
          style={styles.header}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={24} color={colors.text} />
          <View>
            <Text style={styles.title}>{t("Chat")}</Text>
            <Text style={styles.subtitle}>{t("Customer Care Service")}</Text>
          </View>
        </TouchableOpacity>

        {/* Chat messages - This is the key fix */}
        <ScrollView
          ref={scrollRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={true}
          bounces={true}
          alwaysBounceVertical={false}
          onScrollBeginDrag={() => {
            isManualScroll.current = true;
          }}
          onMomentumScrollEnd={() => {
            // Reset manual scroll flag after scroll animation ends
            setTimeout(() => {
              isManualScroll.current = false;
            }, 100);
          }}
        >
          {messages.map((msg) => (
            <View
              key={msg.id}
              style={[
                styles.messageBox,
                msg.type === "user" && styles.userMessage,
              ]}
            >
              {msg.text ? (
                <Text style={styles.messageText}>{msg.text}</Text>
              ) : null}

              {msg.image ? (
                <Image
                  source={{ uri: msg.image.uri }}
                  style={styles.messageImage}
                />
              ) : null}

              <Text style={styles.timestampText}>
                {msg.timestamp ? formatDate(msg.timestamp) : ""}
              </Text>
            </View>
          ))}
        </ScrollView>

        {/* Image preview */}
        {selectedImage && (
          <View style={styles.previewContainer}>
            <Image
              source={{ uri: selectedImage.uri }}
              style={styles.previewImage}
            />
            <TouchableOpacity onPress={() => setSelectedImage(null)}>
              <Ionicons name="close-circle" size={24} color="red" />
            </TouchableOpacity>
          </View>
        )}

        {/* Input bar */}
        <View style={[styles.inputBar, { backgroundColor: colors.card }]}>
          <TouchableOpacity onPress={pickImage}>
            <Ionicons
              name="image"
              size={24}
              color="#A98BFD"
              style={styles.imageIcon}
            />
          </TouchableOpacity>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.input,
                color: colors.text,
              },
            ]}
            value={inputText}
            onChangeText={setInputText}
            placeholder={t("Type your message")}
            multiline
            placeholderTextColor={colors.text}
            textAlignVertical="center"
          />
          <TouchableOpacity style={styles.sendButton} onPress={sendMessage}>
            <Ionicons name="send" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ChatBotScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 10,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    color: "#6C63FF",
  },
  subtitle: {
    fontSize: 12,
    color: "#999",
  },
  // Key styling changes for proper scrolling
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 20,
    paddingBottom: 10,
    flexGrow: 1,
  },
  messageBox: {
    backgroundColor: "#E4EDFF",
    padding: 12,
    borderRadius: 16,
    marginBottom: 12,
    maxWidth: "80%",
    alignSelf: "flex-start",
  },
  userMessage: {
    backgroundColor: "#DCF8C6",
    alignSelf: "flex-end",
  },
  messageText: {
    fontSize: 14,
    color: "#333",
    lineHeight: 20,
  },
  messageImage: {
    width: 150,
    height: 150,
    marginTop: 6,
    borderRadius: 8,
    resizeMode: "cover",
  },
  inputBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    padding: 12,
    borderTopWidth: 1,
    borderColor: "#eee",
  },
  imageIcon: {
    marginRight: 8,
    marginBottom: 8,
  },
  input: {
    flex: 1,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#ddd",
    marginRight: 8,
    maxHeight: 100,
    minHeight: 40,
  },
  sendButton: {
    backgroundColor: "#A98BFD",
    padding: 10,
    borderRadius: 20,
    marginBottom: 2,
  },
  previewContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 12,
    backgroundColor: "#f0f0f0",
    marginHorizontal: 12,
    borderRadius: 8,
    marginBottom: 4,
  },
  previewImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    resizeMode: "cover",
  },
  toastWrapper: {
    position: "absolute",
    top: 10,
    right: 0,
    left: 0,
    zIndex: 9999,
    elevation: 9999,
  },
  timestampText: {
    fontSize: 10,
    color: "#888",
    marginTop: 4,
    alignSelf: "flex-end",
  },
});
