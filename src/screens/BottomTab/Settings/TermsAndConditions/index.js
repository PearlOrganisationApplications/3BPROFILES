import React, { useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from "react-native";
import { Ionicons, Feather } from "@expo/vector-icons";
import { ThemeContext } from "../../../../constants/Context";
import { t } from "../../../../Language/translation/translatelang.js";
import { SafeAreaView } from "react-native-safe-area-context";

export default function TermsAndConditions({ navigation }) {
  const theme = useContext(ThemeContext);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header with back button */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Feather name="chevron-left" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Intro section */}
      <View style={styles.topSection}>
        <Text style={styles.title}>{t("Hello")} 👋</Text>
        <Text style={styles.subtitle}>
          {t("Before you start exploring, please read and accept our")}{" "}
          <Text style={styles.highlight}>{t("Terms and Conditions")}</Text>
        </Text>
      </View>

      {/* Scrollable Terms */}
      <View style={[styles.contentBox, { backgroundColor: theme.colors.card }]}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <Text style={[styles.termsTitle, { color: theme.colors.text }]}>
            {t("Terms and Conditions")}
          </Text>

          {/* Sections */}
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            1. {t("Acceptance of Terms")}
          </Text>
          <Text style={[styles.paragraph, { color: theme.colors.text }]}>
            {t(
              "By accessing or using the 3B Profiles application (web or mobile), you agree to be bound by these Terms & Conditions. If you do not agree, you must discontinue use of the application immediately."
            )}
          </Text>

          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            2. {t("Eligibility")}
          </Text>
          <Text style={[styles.paragraph, { color: theme.colors.text }]}>
            {t(
              "You must be at least 18 years old to use our services. By using the app, you confirm that you meet this requirement and are legally capable of entering into a binding agreement."
            )}
          </Text>

          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            3. {t("Account Registration & Responsibilities")}
          </Text>
          <Text style={[styles.paragraph, { color: theme.colors.text }]}>
            {t(
              "Users must provide accurate and complete information during registration, including name, email, phone, and GSTIN (where applicable). You are responsible for maintaining the confidentiality of your login credentials, and any activity under your account will be considered your responsibility."
            )}
          </Text>

          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            4. {t("Use of Services")}
          </Text>
          <Text style={[styles.paragraph, { color: theme.colors.text }]}>
            {t(
              "The application may only be used for lawful purposes related to inventory management, transactions, and services provided by 3B Profiles Pvt. Ltd. You agree not to misuse the platform for fraudulent or illegal activities, attempt to hack or disrupt our systems, or use automated bots/scrapers to access the app."
            )}
          </Text>

          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            5. {t("Orders, Payments & Invoices")}
          </Text>
          <Text style={[styles.paragraph, { color: theme.colors.text }]}>
            {t(
              "GSTIN details provided by you will be used solely for generating GST-compliant invoices. You are responsible for ensuring accuracy of billing information. Payments, if applicable, are final and non-refundable except as required by law."
            )}
          </Text>

          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            6. {t("Intellectual Property")}
          </Text>
          <Text style={[styles.paragraph, { color: theme.colors.text }]}>
            {t(
              "All content, software, logos, trademarks, and materials in the app are owned by 3B Profiles Pvt. Ltd. and protected under applicable intellectual property laws. Users are granted a limited, non-exclusive, non-transferable license to use the app for personal/business purposes only."
            )}
          </Text>

          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            7. {t("Privacy & Data Protection")}
          </Text>
          <Text style={[styles.paragraph, { color: theme.colors.text }]}>
            {t(
              "Your personal data will be collected, stored, and processed in accordance with our Privacy Policy. By using the app, you consent to such processing."
            )}
          </Text>

          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            8. {t("Third-Party Services")}
          </Text>
          <Text style={[styles.paragraph, { color: theme.colors.text }]}>
            {t(
              "Certain features may involve third-party service providers such as SMS verification and email notifications. We are not responsible for the acts, omissions, or failures of such third parties."
            )}
          </Text>

          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            9. {t("Limitation of Liability")}
          </Text>
          <Text style={[styles.paragraph, { color: theme.colors.text }]}>
            {t(
              "To the maximum extent permitted by law, 3B Profiles Pvt. Ltd. will not be liable for indirect, incidental, or consequential damages. Our total liability to you for any claim shall not exceed the amount paid (if any) for use of the application within the last 12 months."
            )}
          </Text>

          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            10. {t("Termination of Access")}
          </Text>
          <Text style={[styles.paragraph, { color: theme.colors.text }]}>
            {t(
              "We may suspend or terminate your account at any time, without prior notice, if you violate these Terms & Conditions or applicable laws."
            )}
          </Text>

          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            11. {t("Governing Law & Jurisdiction")}
          </Text>
          <Text style={[styles.paragraph, { color: theme.colors.text }]}>
            {t(
              "These Terms shall be governed by and construed in accordance with the laws of India. Any disputes shall be subject to the exclusive jurisdiction of the courts of New Delhi, India."
            )}
          </Text>

          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            12. {t("Changes to Terms")}
          </Text>
          <Text style={[styles.paragraph, { color: theme.colors.text }]}>
            {t(
              "We reserve the right to update or modify these Terms at any time. Updates will be notified through the app or email. Continued use of the application constitutes acceptance of updated Terms."
            )}
          </Text>

          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            13. {t("Contact Information")}
          </Text>
          <Text style={[styles.paragraph, { color: theme.colors.text }]}>
            {t("For any queries regarding these Terms, please contact us at")}
            {"\n"}
          </Text>
          <View
            style={{
              flexDirection: "row",
              gap: 10,
            }}
          >
            <Feather
              name="mail"
              size={22}
              color={"#6E00FF"}
              style={{ marginTop: 1 }}
            />
            <Text style={[styles.support, { color: "#6E00FF" }]}>
              support@3bprofilespvtltd.com{"\n"}
              {/* Address: [Insert Registered Office Address] */}
            </Text>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const { width, height } = Dimensions.get("window");

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#6E00FF",
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  topSection: {
    paddingHorizontal: 20,
    marginTop: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: "#fff",
    lineHeight: 22,
  },
  highlight: {
    color: "#FF97D0",
    fontWeight: "600",
  },
  contentBox: {
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    marginTop: 30,
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 46,
  },
  termsTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 8,
    marginTop: 15,
  },
  updatedText: {
    fontSize: 12,
    marginBottom: 15,
  },
  paragraph: {
    fontSize: 14,
    marginBottom: 15,
    lineHeight: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 5,
  },
  support: {
    fontSize: 18,
    fontWeight: "600",
  },
});
