package com.kovai.stories.admin.ui.widgets;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Path;
import android.util.AttributeSet;
import android.view.View;
import android.widget.LinearLayout;
import androidx.annotation.Nullable;
import com.kovai.stories.admin.R;

public class WavyBottomNavigationView extends View {
    private Paint wavePaint;
    private Path wavePath;
    private int waveColor;

    public WavyBottomNavigationView(Context context) {
        super(context);
        init();
    }

    public WavyBottomNavigationView(Context context, @Nullable AttributeSet attrs) {
        super(context, attrs);
        init();
    }

    public WavyBottomNavigationView(Context context, @Nullable AttributeSet attrs, int defStyleAttr) {
        super(context, attrs, defStyleAttr);
        init();
    }

    private void init() {
        wavePaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        wavePaint.setStyle(Paint.Style.FILL);
        waveColor = androidx.core.content.ContextCompat.getColor(getContext(), R.color.nav_wave_color);
        wavePaint.setColor(waveColor);
        wavePath = new Path();
    }

    @Override
    protected void onDraw(Canvas canvas) {
        super.onDraw(canvas);
        
        int width = getWidth();
        int height = getHeight();
        
        if (width <= 0 || height <= 0) return;
        
        // Create wavy path - wave at the top
        wavePath.reset();
        wavePath.moveTo(0, 0);
        
        // Draw wavy curve
        float waveAmplitude = 15f;
        float waveLength = width / 3f;
        
        if (waveLength > 0) {
            for (float x = 0; x <= width; x += 1) {
                float y = (float) (waveAmplitude * Math.sin((x / waveLength) * 2 * Math.PI)) + waveAmplitude;
                wavePath.lineTo(x, y);
            }
        } else {
            wavePath.lineTo(width, 0);
        }
        
        wavePath.lineTo(width, height);
        wavePath.lineTo(0, height);
        wavePath.close();
        
        canvas.drawPath(wavePath, wavePaint);
    }
}

