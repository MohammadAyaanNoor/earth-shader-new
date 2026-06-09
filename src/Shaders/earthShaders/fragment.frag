uniform sampler2D uDayTexture;
uniform sampler2D uNightTexture;
uniform sampler2D uCloudTexture;
uniform vec3 uSunDirection;
uniform vec3 uAtmosphereDayColor;
uniform vec3 uAtmosphereTwilightColor;


varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;



void main(){
    vec3 viewDirection = normalize(vPosition - cameraPosition);
    vec3 normal = normalize(vNormal);
    vec3 color = vec3(0.0);

    //sun orientation
    float uSunOrientation = dot(uSunDirection,normal);


    float dayMix = smoothstep(-0.25,0.5,uSunOrientation);
    vec3 dayTexture = texture(uDayTexture,vUv).rgb;
    vec3 nightTexture = texture(uNightTexture,vUv).rgb;

    color = mix(nightTexture,dayTexture,dayMix);

    vec2 specularCloudsColor = texture(uCloudTexture,vUv).rg;
    float cloudMix = smoothstep(0.5,1.0,specularCloudsColor.g);
    cloudMix *= dayMix;
    color = mix(color,vec3(1.0),cloudMix);

    //fresnel
    float fresnel = dot(viewDirection,normal) + 1.0;
    fresnel = pow(fresnel,2.0);

    float atmosphereDayMix = smoothstep(-0.5,1.0,uSunOrientation);
    vec3 atmosphereColor = mix(uAtmosphereTwilightColor,uAtmosphereDayColor,atmosphereDayMix);
    color = mix(color,atmosphereColor,fresnel * atmosphereDayMix);

    //water color
    float waterMask = smoothstep(4.05,5.0, dayTexture.b);
    float waterStrength = waterMask * dayMix;

    //specular
    vec3 reflection = reflect(-uSunDirection,normal);
    float specular = -dot(reflection,viewDirection);
    specular = max(specular,0.0);
    specular = pow(specular,32.0);
    specular *= specularCloudsColor.r;
    vec3 specularColor = mix(vec3(1.0),atmosphereColor,fresnel);
    color += specular * specularColor * waterStrength;

    gl_FragColor = vec4(color,1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
}