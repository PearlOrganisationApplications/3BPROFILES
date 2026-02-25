import React from "react";
import {
  TouchableOpacity,
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
} from "react-native";
import { t } from "../../../Language/translation/translatelang";

export default function CompanySection({
  companies = [],
  selectedCompany,
  onSelectCompany,
}) {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>{t("Select Company")}</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.companies}
      >
        {companies.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.companyCard,
              selectedCompany?._id === item._id && styles.activeCompanyCard,
            ]}
            onPress={() => onSelectCompany(item)}
          >
            <Image
              source={{ uri: item.logo?.url || item.logo }}
              style={styles.logo}
              resizeMode="contain"
            />
            <Text style={styles.name}>{item.name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 18,
  },
  heading: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 12,
  },
  companies: {
    flexDirection: "row",
    gap: 10,
    paddingRight: 10,
  },
  companyCard: {
    width: 90,
    alignItems: "center",
    padding: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "transparent",
    backgroundColor: "#F9F9F9",
  },
  activeCompanyCard: {
    borderColor: "#0047FF",
    backgroundColor: "#E5EBFC",
  },
  logo: {
    width: 50,
    height: 50,
    marginBottom: 6,
    borderRadius: 25,
  },
  name: {
    fontSize: 12,
    textAlign: "center",
  },
});
