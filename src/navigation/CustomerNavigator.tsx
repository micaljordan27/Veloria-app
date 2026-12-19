import * as React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Calendar, Compass, Home, ShoppingBag, User } from 'lucide-react-native';
import { FloatingTabBar } from './FloatingTabBar';
import { useRealtimeCustomer } from '../hooks';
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
import { ShopOrderStatusScreen } from '../screens/customer/ShopOrderStatusScreen';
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
  const cartCount = useShopStore((s) => s.cartCount);

  return (
    <Tab.Navigator
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size, focused }) => (
            <Home size={Math.min(size, 20)} color={color} strokeWidth={focused ? 2.4 : 1.85} />
          ),
        }}
      />
      <Tab.Screen
        name="DiscoverTab"
        component={DiscoverScreen}
        options={{
          title: 'Discover',
          tabBarIcon: ({ color, size, focused }) => (
            <Compass size={Math.min(size, 20)} color={color} strokeWidth={focused ? 2.4 : 1.85} />
          ),
        }}
      />
      <Tab.Screen
        name="ShopTab"
        component={ShopHomeScreen}
        options={{
          title: 'Shop',
          tabBarBadge: cartCount > 0 ? cartCount : undefined,
          tabBarIcon: ({ color, size, focused }) => (
            <ShoppingBag size={Math.min(size, 20)} color={color} strokeWidth={focused ? 2.4 : 1.85} />
          ),
        }}
      />
      <Tab.Screen
        name="AppointmentsTab"
        component={AppointmentsScreen}
        options={{
          title: 'Bookings',
          tabBarIcon: ({ color, size, focused }) => (
            <Calendar size={Math.min(size, 20)} color={color} strokeWidth={focused ? 2.4 : 1.85} />
          ),
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size, focused }) => (
            <User size={Math.min(size, 20)} color={color} strokeWidth={focused ? 2.4 : 1.85} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export function CustomerNavigator() {
  useRealtimeCustomer();

  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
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
      <Stack.Screen name="ShopOrderStatus" component={ShopOrderStatusScreen} />
    </Stack.Navigator>
  );
}
