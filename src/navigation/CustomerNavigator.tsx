import * as React from 'react';
import { StyleSheet, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Calendar, Compass, Home, ShoppingBag, User } from 'lucide-react-native';
import { useTheme } from '../components/theme/ThemeProvider';
import { useRealtimeCustomer, useResponsiveLayout } from '../hooks';
import { useShopStore } from '../store';
import type { CustomerStackParamList, CustomerTabParamList } from '../types/navigation';
import { HomeScreen } from '../screens/customer/HomeScreen';
import { DiscoverScreen } from '../screens/customer/DiscoverScreen';
import { AppointmentsScreen } from '../screens/customer/AppointmentsScreen';
import { ArtistDetailScreen } from '../screens/customer/ArtistDetailScreen';
import { BookingWizardScreen } from '../screens/customer/BookingWizardScreen';
import {
  ShopCartScreen,
  ShopCategoryScreen,
  ShopCheckoutScreen,
  ShopHomeScreen,
  ShopOrderDetailScreen,
  ShopOrdersScreen,
  ShopProductScreen,
  ShopSearchScreen,
} from '../screens/customer/ShopScreens';
import {
  ConciergeScreen,
  ConsultationDetailScreen,
  ConsultationNewScreen,
  ConsultationsListScreen,
  CustomDesignScreen,
  GroupDetailScreen,
  GroupNewScreen,
  GroupsListScreen,
  LoyaltyWalletScreen,
  MembershipsScreen,
  PackageDetailScreen,
  PackagesListScreen,
  QueueJoinScreen,
  QueueStatusScreen,
  WalletScreen,
} from '../screens/customer/CustomerFeatureScreens';
import {
  AddressesScreen,
  CustomerDeleteAccountScreen,
  CustomerInviteScreen,
  FavoritesScreen,
  NotificationsScreen,
  ProfileScreen,
  ReminderSettingsScreen,
} from '../screens/customer/CustomerAccountScreens';

const Tab = createBottomTabNavigator<CustomerTabParamList>();
const Stack = createNativeStackNavigator<CustomerStackParamList>();

function CustomerTabs() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const cartCount = useShopStore((s) => s.cartCount);

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: tokens.primary,
        tabBarInactiveTintColor: tokens.mutedFg,
        tabBarStyle: {
          backgroundColor: tokens.card,
          borderTopColor: tokens.border,
          borderTopWidth: StyleSheet.hairlineWidth,
          height: layout.tabBarHeight + 4,
          paddingBottom: layout.tabBarBottomPadding,
          paddingTop: 6,
        },
        tabBarItemStyle: { minWidth: 0, paddingHorizontal: 2 },
        tabBarLabelStyle: { fontSize: layout.isCompact ? 10 : 11, fontWeight: '700', marginTop: 2 },
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size, focused }) => (
            <View style={{ alignItems: 'center' }}>
              {focused && <View style={{ width: 20, height: 2.5, borderRadius: 2, backgroundColor: tokens.primary, marginBottom: 3 }} />}
              <Home size={Math.min(size, 20)} color={color} strokeWidth={focused ? 2.3 : 1.9} />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="DiscoverTab"
        component={DiscoverScreen}
        options={{
          title: 'Discover',
          tabBarIcon: ({ color, size, focused }) => (
            <View style={{ alignItems: 'center' }}>
              {focused && <View style={{ width: 20, height: 2.5, borderRadius: 2, backgroundColor: tokens.primary, marginBottom: 3 }} />}
              <Compass size={Math.min(size, 20)} color={color} strokeWidth={focused ? 2.3 : 1.9} />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="ShopTab"
        component={ShopHomeScreen}
        options={{
          title: 'Shop',
          tabBarBadge: cartCount > 0 ? cartCount : undefined,
          tabBarBadgeStyle: { backgroundColor: tokens.accent, color: '#FFFFFF', fontSize: 10, fontWeight: '800' },
          tabBarIcon: ({ color, size, focused }) => (
            <View style={{ alignItems: 'center' }}>
              {focused && <View style={{ width: 20, height: 2.5, borderRadius: 2, backgroundColor: tokens.primary, marginBottom: 3 }} />}
              <ShoppingBag size={Math.min(size, 20)} color={color} strokeWidth={focused ? 2.3 : 1.9} />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="AppointmentsTab"
        component={AppointmentsScreen}
        options={{
          title: 'Bookings',
          tabBarIcon: ({ color, size, focused }) => (
            <View style={{ alignItems: 'center' }}>
              {focused && <View style={{ width: 20, height: 2.5, borderRadius: 2, backgroundColor: tokens.primary, marginBottom: 3 }} />}
              <Calendar size={Math.min(size, 20)} color={color} strokeWidth={focused ? 2.3 : 1.9} />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size, focused }) => (
            <View style={{ alignItems: 'center' }}>
              {focused && <View style={{ width: 20, height: 2.5, borderRadius: 2, backgroundColor: tokens.primary, marginBottom: 3 }} />}
              <User size={Math.min(size, 20)} color={color} strokeWidth={focused ? 2.3 : 1.9} />
            </View>
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export function CustomerNavigator() {
  useRealtimeCustomer();

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="CustomerTabs" component={CustomerTabs} />
      <Stack.Screen name="ArtistDetail" component={ArtistDetailScreen} />
      <Stack.Screen name="BookingWizard" component={BookingWizardScreen} />
      <Stack.Screen name="PackagesList" component={PackagesListScreen} />
      <Stack.Screen name="PackageDetail" component={PackageDetailScreen} />
      <Stack.Screen name="GroupsList" component={GroupsListScreen} />
      <Stack.Screen name="GroupNew" component={GroupNewScreen} />
      <Stack.Screen name="GroupDetail" component={GroupDetailScreen} />
      <Stack.Screen name="QueueJoin" component={QueueJoinScreen} />
      <Stack.Screen name="QueueStatus" component={QueueStatusScreen} />
      <Stack.Screen name="ConsultationsList" component={ConsultationsListScreen} />
      <Stack.Screen name="ConsultationNew" component={ConsultationNewScreen} />
      <Stack.Screen name="ConsultationDetail" component={ConsultationDetailScreen} />
      <Stack.Screen name="CustomDesign" component={CustomDesignScreen} />
      <Stack.Screen name="Memberships" component={MembershipsScreen} />
      <Stack.Screen name="LoyaltyWallet" component={LoyaltyWalletScreen} />
      <Stack.Screen name="Addresses" component={AddressesScreen} />
      <Stack.Screen name="Wallet" component={WalletScreen} />
      <Stack.Screen name="Concierge" component={ConciergeScreen} />
      <Stack.Screen name="Favorites" component={FavoritesScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen name="ReminderSettings" component={ReminderSettingsScreen} />
      <Stack.Screen name="Invite" component={CustomerInviteScreen} />
      <Stack.Screen name="DeleteAccount" component={CustomerDeleteAccountScreen} />
      <Stack.Screen name="ShopCategory" component={ShopCategoryScreen} />
      <Stack.Screen name="ShopProduct" component={ShopProductScreen} />
      <Stack.Screen name="ShopSearch" component={ShopSearchScreen} />
      <Stack.Screen name="ShopCart" component={ShopCartScreen} />
      <Stack.Screen name="ShopCheckout" component={ShopCheckoutScreen} />
      <Stack.Screen name="ShopOrders" component={ShopOrdersScreen} />
      <Stack.Screen name="ShopOrderDetail" component={ShopOrderDetailScreen} />
    </Stack.Navigator>
  );
}
