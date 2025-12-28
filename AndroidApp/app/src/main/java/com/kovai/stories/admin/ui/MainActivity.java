package com.kovai.stories.admin.ui;

import android.content.Intent;
import android.os.Bundle;
import android.view.MenuItem;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.TextView;
import android.util.Log;
import android.view.animation.OvershootInterpolator;
import androidx.annotation.NonNull;
import androidx.appcompat.app.ActionBarDrawerToggle;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.view.GravityCompat;
import androidx.drawerlayout.widget.DrawerLayout;
import androidx.fragment.app.Fragment;
import com.google.android.material.navigation.NavigationView;
import com.kovai.stories.admin.R;
import com.kovai.stories.admin.ui.auth.LoginActivity;
import com.kovai.stories.admin.ui.dashboard.DashboardFragment;
import com.kovai.stories.admin.ui.orders.OrderManagementFragment;
import com.kovai.stories.admin.ui.products.ProductManagementFragment;
import com.kovai.stories.admin.ui.users.UserManagementFragment;
import com.kovai.stories.admin.utils.SharedPrefsHelper;

public class MainActivity extends AppCompatActivity implements NavigationView.OnNavigationItemSelectedListener {
    private DrawerLayout drawerLayout;
    private NavigationView navigationView;
    private SharedPrefsHelper prefsHelper;
    private int selectedNavItem = -1; // Initially no selection

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        prefsHelper = new SharedPrefsHelper(this);
        
        // Check if logged in
        if (!prefsHelper.isLoggedIn()) {
            startActivity(new Intent(this, LoginActivity.class));
            finish();
            return;
        }

        setupToolbar();
        setupNavigationDrawer();
        setupBottomNavigation();
        
        // Load default fragment
        if (savedInstanceState == null) {
            loadFragment(new DashboardFragment());
        }
    }

    private void setupToolbar() {
        androidx.appcompat.widget.Toolbar toolbar = findViewById(R.id.toolbar);
        setSupportActionBar(toolbar);
        if (getSupportActionBar() != null) {
            getSupportActionBar().setTitle("Admin Dashboard");
        }
    }

    private void setupNavigationDrawer() {
        drawerLayout = findViewById(R.id.drawerLayout);
        navigationView = findViewById(R.id.navigationView);

        ActionBarDrawerToggle toggle = new ActionBarDrawerToggle(
                this, drawerLayout, findViewById(R.id.toolbar),
                R.string.navigation_drawer_open, R.string.navigation_drawer_close);
        drawerLayout.addDrawerListener(toggle);
        toggle.syncState();

        navigationView.setNavigationItemSelectedListener(this);

        // Set user info in header
        if (navigationView.getHeaderCount() > 0) {
            View headerView = navigationView.getHeaderView(0);
            if (headerView != null) {
                TextView tvName = headerView.findViewById(R.id.tvUserName);
                TextView tvEmail = headerView.findViewById(R.id.tvUserEmail);
                if (tvName != null) {
                    tvName.setText(prefsHelper.getName());
                }
                if (tvEmail != null) {
                    tvEmail.setText(prefsHelper.getEmail());
                }
            }
        }
    }

    @Override
    public boolean onNavigationItemSelected(@NonNull MenuItem item) {
        int id = item.getItemId();
        Fragment fragment = null;

        if (id == R.id.nav_dashboard) {
            fragment = new DashboardFragment();
            selectBottomNavItem(R.id.navInbox);
        } else if (id == R.id.nav_products) {
            fragment = new ProductManagementFragment();
            selectBottomNavItem(R.id.navLayers);
        } else if (id == R.id.nav_orders) {
            fragment = new OrderManagementFragment();
            selectBottomNavItem(R.id.navDashboard);
        } else if (id == R.id.nav_users) {
            fragment = new UserManagementFragment();
            selectBottomNavItem(R.id.navGallery);
        } else if (id == R.id.nav_complaints) {
            fragment = new com.kovai.stories.admin.ui.complaints.ComplaintsFragment();
            // Since there's no bottom nav item for complaints, we might just clear selection or pick one
            // Or we can leave the bottom nav selection as is, or deselect all.
            // For now, let's just not call selectBottomNavItem, or maybe select a "Menu" one if it existed logicwise.
            // Actually, selectBottomNavItem resets others. Let's just create a dummy id or not call it.
            // If we don't call it, the previous one remains selected which is confusing.
            // Let's set selectedNavItem to -1 to clear bottom nav highlight if possible.
            // But selectBottomNavItem handles specific IDs.
            // Let's just create a new constant or just leave it. 
            // Better: resetNavItem for all.
            resetNavItem(R.id.navMenu, R.id.navMenuBackground, R.id.navMenuIcon);
            resetNavItem(R.id.navInbox, R.id.navInboxBackground, R.id.navInboxIcon);
            resetNavItem(R.id.navLayers, R.id.navLayersBackground, R.id.navLayersIcon);
            resetNavItem(R.id.navDashboard, R.id.navDashboardBackground, R.id.navDashboardIcon);
            resetNavItem(R.id.navGallery, R.id.navGalleryBackground, R.id.navGalleryIcon);
            selectedNavItem = -1;
        } else if (id == R.id.nav_return_exchange) {
            fragment = new com.kovai.stories.admin.ui.returns.ReturnExchangeFragment();
            resetNavItem(R.id.navMenu, R.id.navMenuBackground, R.id.navMenuIcon);
            resetNavItem(R.id.navInbox, R.id.navInboxBackground, R.id.navInboxIcon);
            resetNavItem(R.id.navLayers, R.id.navLayersBackground, R.id.navLayersIcon);
            resetNavItem(R.id.navDashboard, R.id.navDashboardBackground, R.id.navDashboardIcon);
            resetNavItem(R.id.navGallery, R.id.navGalleryBackground, R.id.navGalleryIcon);
            selectedNavItem = -1;
        } else if (id == R.id.nav_logout) {
            prefsHelper.clear();
            startActivity(new Intent(this, LoginActivity.class));
            finish();
            return true;
        }

        if (fragment != null) {
            loadFragment(fragment);
        }

        drawerLayout.closeDrawer(GravityCompat.START);
        return true;
    }

    private void loadFragment(Fragment fragment) {
        Log.d("MainActivity", "Loading fragment: " + fragment.getClass().getSimpleName());
        Fragment currentFragment = getSupportFragmentManager().findFragmentById(R.id.fragmentContainer);
        if (currentFragment != null && currentFragment.getClass().equals(fragment.getClass())) {
            Log.d("MainActivity", "Fragment already active, skipping reload");
            return;
        }
        getSupportFragmentManager().beginTransaction()
                .replace(R.id.fragmentContainer, fragment)
                .commit();
    }

    private void setupBottomNavigation() {
        View navMenu = findViewById(R.id.navMenu);
        View navInbox = findViewById(R.id.navInbox);
        View navLayers = findViewById(R.id.navLayers);
        View navDashboard = findViewById(R.id.navDashboard);
        View navGallery = findViewById(R.id.navGallery);

        if (navMenu != null) {
            navMenu.setOnClickListener(v -> {
                if (drawerLayout != null) {
                    drawerLayout.openDrawer(GravityCompat.START);
                }
            });
        }

        if (navInbox != null) {
            navInbox.setOnClickListener(v -> {
                selectBottomNavItem(R.id.navInbox);
                loadFragment(new DashboardFragment());
            });
        }

        if (navLayers != null) {
            navLayers.setOnClickListener(v -> {
                selectBottomNavItem(R.id.navLayers);
                loadFragment(new ProductManagementFragment());
            });
        }

        if (navDashboard != null) {
            navDashboard.setOnClickListener(v -> {
                selectBottomNavItem(R.id.navDashboard);
                loadFragment(new OrderManagementFragment());
            });
        }

        if (navGallery != null) {
            navGallery.setOnClickListener(v -> {
                selectBottomNavItem(R.id.navGallery);
                loadFragment(new UserManagementFragment());
            });
        }

        // Set initial selection
        selectBottomNavItem(R.id.navInbox);
    }

    private void selectBottomNavItem(int itemId) {
        if (selectedNavItem == itemId) return;
        selectedNavItem = itemId;
        
        // Reset all items
        resetNavItem(R.id.navMenu, R.id.navMenuBackground, R.id.navMenuIcon);
        resetNavItem(R.id.navInbox, R.id.navInboxBackground, R.id.navInboxIcon);
        resetNavItem(R.id.navLayers, R.id.navLayersBackground, R.id.navLayersIcon);
        resetNavItem(R.id.navDashboard, R.id.navDashboardBackground, R.id.navDashboardIcon);
        resetNavItem(R.id.navGallery, R.id.navGalleryBackground, R.id.navGalleryIcon);
        
        // Select the clicked item
        if (itemId == R.id.navMenu) {
            selectNavItem(R.id.navMenuBackground, R.id.navMenuIcon);
        } else if (itemId == R.id.navInbox) {
            selectNavItem(R.id.navInboxBackground, R.id.navInboxIcon);
        } else if (itemId == R.id.navLayers) {
            selectNavItem(R.id.navLayersBackground, R.id.navLayersIcon);
        } else if (itemId == R.id.navDashboard) {
            selectNavItem(R.id.navDashboardBackground, R.id.navDashboardIcon);
        } else if (itemId == R.id.navGallery) {
            selectNavItem(R.id.navGalleryBackground, R.id.navGalleryIcon);
        }
    }

    private void selectNavItem(int backgroundId, int iconId) {
        View background = findViewById(backgroundId);
        ImageView icon = findViewById(iconId);
        
        if (background != null) {
            background.setVisibility(View.VISIBLE);
            background.setAlpha(0f);
            background.setScaleX(0.5f);
            background.setScaleY(0.5f);
            background.animate()
                    .alpha(1f)
                    .scaleX(1f)
                    .scaleY(1f)
                    .setDuration(300)
                    .setInterpolator(new OvershootInterpolator())
                    .start();
        }
        if (icon != null) {
            icon.setColorFilter(androidx.core.content.ContextCompat.getColor(this, R.color.white));
            icon.animate()
                    .scaleX(1.2f)
                    .scaleY(1.2f)
                    .setDuration(300)
                    .setInterpolator(new OvershootInterpolator())
                    .start();
        }
    }

    private void resetNavItem(int containerId, int backgroundId, int iconId) {
        View background = findViewById(backgroundId);
        ImageView icon = findViewById(iconId);
        
        if (background != null && background.getVisibility() == View.VISIBLE) {
            background.animate()
                    .alpha(0f)
                    .scaleX(0.5f)
                    .scaleY(0.5f)
                    .setDuration(200)
                    .withEndAction(() -> background.setVisibility(View.GONE))
                    .start();
        }
        if (icon != null) {
            icon.setColorFilter(androidx.core.content.ContextCompat.getColor(this, R.color.nav_icon_color));
            icon.animate()
                    .scaleX(1.0f)
                    .scaleY(1.0f)
                    .setDuration(200)
                    .start();
        }
    }

    @Override
    public void onBackPressed() {
        if (drawerLayout != null && drawerLayout.isDrawerOpen(GravityCompat.START)) {
            drawerLayout.closeDrawer(GravityCompat.START);
        } else {
            super.onBackPressed();
        }
    }
}

