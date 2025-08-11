"use client"
import { createStackNavigator } from "@react-navigation/stack"
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs"
import { Ionicons } from "@expo/vector-icons"
import { useAuth } from "../contexts/AuthContext"
import { useTheme } from "../contexts/ThemeContext"

// Auth screens
import LoginScreen from "../screens/auth/LoginScreen"
import SignupScreen from "../screens/auth/SignupScreen"

// User screens
import UserTasksScreen from "../screens/user/UserTasksScreen"
import UserTaskDetailScreen from "../screens/user/UserTaskDetailScreen"
import UserReportScreen from "../screens/user/UserReportScreen"
import UserProfileScreen from "../screens/user/UserProfileScreen"
import UserSettingsScreen from "../screens/user/UserSettingsScreen"

// Maintenance screens
import MaintenanceTasksScreen from "../screens/maintenance/MaintenanceTasksScreen"
import MaintenanceMyTasksScreen from "../screens/maintenance/MaintenanceMyTasksScreen"
import MaintenanceTaskDetailScreen from "../screens/maintenance/MaintenanceTaskDetailScreen"
import MaintenanceProfileScreen from "../screens/maintenance/MaintenanceProfileScreen"
import MaintenanceSettingsScreen from "../screens/maintenance/MaintenanceSettingsScreen"

// Admin screens
import AdminDashboardScreen from "../screens/admin/AdminDashboardScreen"
import AdminTasksScreen from "../screens/admin/AdminTasksScreen"
import AdminTaskDetailScreen from "../screens/admin/AdminTaskDetailScreen"
import AdminUsersScreen from "../screens/admin/AdminUsersScreen"
import AdminUserDetailScreen from "../screens/admin/AdminUserDetailScreen"
import AdminBuildingsScreen from "../screens/admin/AdminBuildingsScreen"
import AdminBuildingDetailScreen from "../screens/admin/AdminBuildingDetailScreen"
import AdminSettingsScreen from "../screens/admin/AdminSettingsScreen"
import AdminCreateAdminScreen from "../screens/admin/AdminCreateAdminScreen"
import AdminCreateUserScreen from "../screens/admin/AdminCreateUserScreen"

// Define navigation types
export type RootStackParamList = {
  // Auth screens
  Login: undefined
  Signup: undefined
  
  // User tabs
  UserTabs: undefined
  UserTasksTab: undefined
  UserTaskDetail: { taskId: string }
  UserReportTab: undefined
  UserProfileTab: undefined
  UserSettings: undefined
  
  // Maintenance tabs
  MaintenanceTabs: undefined
  MaintenanceTasks: undefined
  MaintenanceTaskDetail: { taskId: string }
  MaintenanceMyTasks: undefined
  MaintenanceMyTaskDetail: { taskId: string }
  MaintenanceProfile: undefined
  MaintenanceSettings: undefined
  
  // Admin tabs
  AdminTabs: undefined
  AdminDashboard: undefined
  AdminTasks: undefined
  AdminTaskDetail: { taskId: string }
  AdminUsers: undefined
  AdminUserDetail: { userId: string; userType: string }
  AdminBuildings: undefined
  AdminBuildingDetail: { buildingId: string }
  AdminSettings: undefined
  AdminCreateAdmin: undefined
  AdminCreateUser: { userType: string }
}

const AuthStack = createStackNavigator<RootStackParamList>()
const UserStack = createStackNavigator<RootStackParamList>()
const MaintenanceStack = createStackNavigator<RootStackParamList>()
const AdminStack = createStackNavigator<RootStackParamList>()
const RootStack = createStackNavigator<RootStackParamList>()

const UserTab = createBottomTabNavigator<RootStackParamList>()
const MaintenanceTab = createBottomTabNavigator<RootStackParamList>()
const AdminTab = createBottomTabNavigator<RootStackParamList>()


// Auth navigator
const AuthNavigator = () => (
  <AuthStack.Navigator screenOptions={{ headerShown: false }}>
    <AuthStack.Screen name="Login" component={LoginScreen} />
    <AuthStack.Screen name="Signup" component={SignupScreen} />
  </AuthStack.Navigator>
)

// User tab navigator
const UserTabNavigator = () => {
  const { colors } = useTheme()

  return (
    <UserTab.Navigator
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { borderTopColor: colors.border },
        headerShown: false
      }}
    >
      <UserTab.Screen
        name="UserTasksTab"
        component={UserTasksScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="clipboard-outline" size={size} color={color} />
          ),
          tabBarLabel: "Tasks",
        }}
      />
      <UserTab.Screen
        name="UserReportTab"
        component={UserReportScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="add-circle-outline" size={size} color={color} />
          ),
          tabBarLabel: "Report",
        }}
      />
      <UserTab.Screen
        name="UserProfileTab"
        component={UserProfileScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-outline" size={size} color={color} />
          ),
          tabBarLabel: "Profile",
        }}
      />
    </UserTab.Navigator>
  )
}

const UserTasksNavigator = () => (
  <UserStack.Navigator>
    <UserStack.Screen name="UserTasksTab" component={UserTasksScreen} options={{ headerShown: false }} />
    <UserStack.Screen name="UserTaskDetail" component={UserTaskDetailScreen} options={{ headerShown: false }} />
  </UserStack.Navigator>
)

const UserProfileNavigator = () => (
  <UserStack.Navigator>
    <UserStack.Screen name="UserProfileTab" component={UserProfileScreen} options={{ headerShown: false }} />
  </UserStack.Navigator>
)

const UserSettingsNavigator = () => (
  <UserStack.Navigator>
    <UserStack.Screen name="UserSettings" component={UserSettingsScreen} options={{ headerShown: false }} />
  </UserStack.Navigator>
)

const MaintenanceTabNavigator = () => {
  const { colors } = useTheme()

  return (
    <MaintenanceTab.Navigator
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { borderTopColor: colors.border },
        headerShown: false
      }}
    >
      <MaintenanceTab.Screen
        name="MaintenanceTasks"
        component={MaintenanceTasksScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="clipboard-outline" size={size} color={color} />
          ),
          tabBarLabel: "All Tasks",
        }}
      />
      <MaintenanceTab.Screen
        name="MaintenanceMyTasks"
        component={MaintenanceMyTasksScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="checkmark-circle-outline" size={size} color={color} />
          ),
          tabBarLabel: "My Tasks",
        }}
      />
      <MaintenanceTab.Screen
        name="MaintenanceProfile"
        component={MaintenanceProfileScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-outline" size={size} color={color} />
          ),
          tabBarLabel: "Profile",
        }}
      />
    </MaintenanceTab.Navigator>
  )
}

const MaintenanceTasksNavigator = () => (
  <MaintenanceStack.Navigator>
    <MaintenanceStack.Screen
      name="MaintenanceTasks"
      component={MaintenanceTasksScreen}
      options={{ headerShown: false }}
    />
    <MaintenanceStack.Screen
      name="MaintenanceTaskDetail"
      component={MaintenanceTaskDetailScreen}
      options={{ headerShown: false }}
    />
  </MaintenanceStack.Navigator>
)

const MaintenanceMyTasksNavigator = () => (
  <MaintenanceStack.Navigator>
    <MaintenanceStack.Screen
      name="MaintenanceMyTasks"
      component={MaintenanceMyTasksScreen}
      options={{ headerShown: false }}
    />
    <MaintenanceStack.Screen
      name="MaintenanceMyTaskDetail"
      component={MaintenanceTaskDetailScreen}
      options={{ headerShown: false }}
    />
  </MaintenanceStack.Navigator>
)

const MaintenanceProfileNavigator = () => (
  <MaintenanceStack.Navigator>
    <MaintenanceStack.Screen name="MaintenanceProfile" component={MaintenanceProfileScreen} options={{ headerShown: false }}/>
  </MaintenanceStack.Navigator>
)

const MaintenanceSettingsNavigator = () => (
  <UserStack.Navigator>
    <UserStack.Screen name="MaintenanceSettings" component={MaintenanceSettingsScreen} options={{ headerShown: false }} />
  </UserStack.Navigator>
)

const AdminTabNavigator = () => {
  const { colors } = useTheme()

  return (
    <AdminTab.Navigator
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { borderTopColor: colors.border },
        headerShown: false
      }}
    >
      <AdminTab.Screen
        name="AdminDashboard"
        component={AdminDashboardScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="grid-outline" size={size} color={color} />
          ),
          tabBarLabel: "Dashboard",
        }}
      />
      <AdminTab.Screen
        name="AdminTasks"
        component={AdminTasksScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="clipboard-outline" size={size} color={color} />
          ),
          tabBarLabel: "Tasks",
        }}
      />
      <AdminTab.Screen
        name="AdminUsers"
        component={AdminUsersScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="people-outline" size={size} color={color} />
          ),
          tabBarLabel: "Users",
        }}
      />
      <AdminTab.Screen
        name="AdminBuildings"
        component={AdminBuildingsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="business-outline" size={size} color={color} />
          ),
          tabBarLabel: "Buildings",
        }}
      />
    </AdminTab.Navigator>
  )
}

const AdminTasksNavigator = () => (
  <AdminStack.Navigator>
    <AdminStack.Screen name="AdminTasks" component={AdminTasksScreen} options={{ headerShown: false }} />
    <AdminStack.Screen name="AdminTaskDetail" component={AdminTaskDetailScreen} options={{ headerShown: false }} />
  </AdminStack.Navigator>
)

const AdminUsersNavigator = () => (
  <AdminStack.Navigator>
    <AdminStack.Screen name="AdminUsers" component={AdminUsersScreen} options={{ headerShown: false }} />
    <AdminStack.Screen name="AdminUserDetail" component={AdminUserDetailScreen} options={{ headerShown: false }} />
    <AdminStack.Screen name="AdminCreateUser" component={AdminCreateUserScreen} options={{ headerShown: false }} />
    <AdminStack.Screen name="AdminCreateAdmin" component={AdminCreateAdminScreen} options={{ headerShown: false }} />
    <AdminStack.Screen name="AdminSettings" component={AdminSettingsScreen} options={{ headerShown: false }} />
  </AdminStack.Navigator>
)

const AdminBuildingsNavigator = () => (
  <AdminStack.Navigator>
    <AdminStack.Screen name="AdminBuildings" component={AdminBuildingsScreen} options={{ headerShown: false }} />
    <AdminStack.Screen
      name="AdminBuildingDetail"
      component={AdminBuildingDetailScreen}
      options={{ headerShown: false }}
    />
  </AdminStack.Navigator>
)

const AppNavigator = () => {
  const { user, isLoading } = useAuth()

  if (isLoading) return null

  return (
    <RootStack.Navigator screenOptions={{ headerShown: false }}>
      {!user ? (
        <>
          <RootStack.Screen name="Login" component={LoginScreen} />
          <RootStack.Screen name="Signup" component={SignupScreen} />
        </>
      ) : user.userType === "admin" ? (
        <>
          <RootStack.Screen name="AdminTabs" component={AdminTabNavigator} />
          <RootStack.Screen name="AdminTaskDetail" component={AdminTaskDetailScreen} />
          <RootStack.Screen name="AdminUserDetail" component={AdminUserDetailScreen} />
          <RootStack.Screen name="AdminBuildingDetail" component={AdminBuildingDetailScreen} />
          <RootStack.Screen name="AdminCreateUser" component={AdminCreateUserScreen} />
          <RootStack.Screen name="AdminCreateAdmin" component={AdminCreateAdminScreen} />
          <RootStack.Screen name="AdminSettings" component={AdminSettingsScreen} />
        </>
      ) : user.userType === "maintenance" ? (
        <>
          <RootStack.Screen name="MaintenanceTabs" component={MaintenanceTabNavigator} />
          <RootStack.Screen name="MaintenanceTaskDetail" component={MaintenanceTaskDetailScreen} />
          <RootStack.Screen name="MaintenanceMyTaskDetail" component={MaintenanceTaskDetailScreen} />
          <RootStack.Screen name="MaintenanceSettings" component={MaintenanceSettingsScreen} />
        </>
      ) : (
        <>
          <RootStack.Screen name="UserTabs" component={UserTabNavigator} />
          <RootStack.Screen name="UserTaskDetail" component={UserTaskDetailScreen} />
          <RootStack.Screen name="UserSettings" component={UserSettingsScreen} />
        </>
      )}
    </RootStack.Navigator>
  )
}

export default AppNavigator

