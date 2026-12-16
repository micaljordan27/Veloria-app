import * as React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Calendar, ClipboardList, LayoutDashboard, Menu, MessageCircle, Ticket } from 'lucide-react-native';
import { FloatingTabBar } from './FloatingTabBar';
import { useRealtimeArtist, useResponsiveLayout } from '../hooks';
import type { ArtistStackParamList, ArtistTabParamList } from '../types/navigation';
import {
  ArtistBookingsScreen,
  BookingDetailScreen,
  CalendarScreen,
  DashboardScreen,
  ManualBookingScreen,
  QueueConsoleScreen,
} from '../screens/artist/ArtistMainScreens';
import {
  ArtistConsultationDetailScreen,
  ConsultationsInboxScreen,
  CustomersCRMScreen,
  InboxScreen,
  PortfolioScreen,
  ServicesManagerScreen,
  StaffManagerScreen,
  WaThreadScreen,
} from '../screens/artist/ArtistInboxAndCatalogScreens';
import {
  ArtistDeleteAccountScreen,
  ArtistGroupDetailScreen,
  ArtistGroupsListScreen,
  ArtistInviteScreen,
  ArtistNotificationsScreen,
  ArtistReminderSettingsScreen,
  BusinessProfileScreen,
  EarningsScreen,
  LoyaltyManagerScreen,
  MembershipsManagerScreen,
  MoreScreen,
  PackagesManagerScreen,
  SellerOrdersScreen,
  SellerProductsScreen,
  SellerShopScreen,
  ServiceAreaScreen,
  WorkingHoursScreen,
} from '../screens/artist/ArtistGrowthAndSettingsScreens';

const Tab = createBottomTabNavigator<ArtistTabParamList>();
const Stack = createNativeStackNavigator<ArtistStackParamList>();

function ArtistTabs() {
  const layout = useResponsiveLayout();
  const iconSize = layout.isCompact ? 18 : 20;
  return (
    <Tab.Navigator
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen
        name="DashboardTab"
        component={DashboardScreen}
        options={{
          title: layout.isCompact ? 'Home' : 'Dashboard',
          tabBarIcon: ({ color, focused }) => (
            <LayoutDashboard size={iconSize} color={color} strokeWidth={focused ? 2.4 : 1.85} />
          ),
        }}
      />
      <Tab.Screen
        name="BookingsTab"
        component={ArtistBookingsScreen}
        options={{
          title: 'Bookings',
          tabBarIcon: ({ color, focused }) => (
            <ClipboardList size={iconSize} color={color} strokeWidth={focused ? 2.4 : 1.85} />
          ),
        }}
      />
      <Tab.Screen
        name="QueueTab"
        component={QueueConsoleScreen}
        options={{
          title: 'Queue',
          tabBarIcon: ({ color, focused }) => (
            <Ticket size={iconSize} color={color} strokeWidth={focused ? 2.4 : 1.85} />
          ),
        }}
      />
      <Tab.Screen
        name="CalendarTab"
        component={CalendarScreen}
        options={{
          title: 'Calendar',
          tabBarIcon: ({ color, focused }) => (
            <Calendar size={iconSize} color={color} strokeWidth={focused ? 2.4 : 1.85} />
          ),
        }}
      />
      <Tab.Screen
        name="InboxTab"
        component={InboxScreen}
        options={{
          title: 'Inbox',
          tabBarIcon: ({ color, focused }) => (
            <MessageCircle size={iconSize} color={color} strokeWidth={focused ? 2.4 : 1.85} />
          ),
        }}
      />
      <Tab.Screen
        name="MoreTab"
        component={MoreScreen}
        options={{
          title: 'More',
          tabBarIcon: ({ color, focused }) => (
            <Menu size={iconSize} color={color} strokeWidth={focused ? 2.4 : 1.85} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export function ArtistNavigator() {
  useRealtimeArtist();

  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="ArtistTabs" component={ArtistTabs} />
      <Stack.Screen name="BookingDetail" component={BookingDetailScreen} />
      <Stack.Screen name="ManualBooking" component={ManualBookingScreen} />
      <Stack.Screen name="WaThread" component={WaThreadScreen} />
      <Stack.Screen name="StaffManager" component={StaffManagerScreen} />
      <Stack.Screen name="ServicesManager" component={ServicesManagerScreen} />
      <Stack.Screen name="Portfolio" component={PortfolioScreen} />
      <Stack.Screen name="CustomersCRM" component={CustomersCRMScreen} />
      <Stack.Screen name="ConsultationsInbox" component={ConsultationsInboxScreen} />
      <Stack.Screen name="ConsultationDetail" component={ArtistConsultationDetailScreen} />
      <Stack.Screen name="PackagesManager" component={PackagesManagerScreen} />
      <Stack.Screen name="GroupsList" component={ArtistGroupsListScreen} />
      <Stack.Screen name="GroupDetail" component={ArtistGroupDetailScreen} />
      <Stack.Screen name="LoyaltyManager" component={LoyaltyManagerScreen} />
      <Stack.Screen name="MembershipsManager" component={MembershipsManagerScreen} />
      <Stack.Screen name="Earnings" component={EarningsScreen} />
      <Stack.Screen name="ServiceArea" component={ServiceAreaScreen} />
      <Stack.Screen name="WorkingHours" component={WorkingHoursScreen} />
      <Stack.Screen name="BusinessProfile" component={BusinessProfileScreen} />
      <Stack.Screen name="SellerShop" component={SellerShopScreen} />
      <Stack.Screen name="SellerProducts" component={SellerProductsScreen} />
      <Stack.Screen name="SellerOrders" component={SellerOrdersScreen} />
      <Stack.Screen name="Notifications" component={ArtistNotificationsScreen} />
      <Stack.Screen name="ReminderSettings" component={ArtistReminderSettingsScreen} />
      <Stack.Screen name="Invite" component={ArtistInviteScreen} />
      <Stack.Screen name="DeleteAccount" component={ArtistDeleteAccountScreen} />
    </Stack.Navigator>
  );
}
