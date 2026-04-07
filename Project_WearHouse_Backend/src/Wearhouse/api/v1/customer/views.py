from rest_framework.decorators import api_view,permission_classes
from rest_framework.permissions import AllowAny,IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework import status
import random
from django.core.mail import send_mail
from django.conf import settings
from django.contrib.auth import authenticate
from users.models import User
from customer.models import Customer
from django.db.models import Sum,Count
from api.v1.customer.serializers import *
from api.v1.company.serializers import *


@api_view(['POST'])
@permission_classes([AllowAny])
def verify_otp(request):
    email = request.data.get('email')
    otp = request.data.get('otp')

    if not email or not otp:
        return Response({'error': 'Email and OTP are required.'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        user = User.objects.get(email=email, otp=otp)
        user.is_verified = True
        user.otp = None  # Clear OTP after use
        user.save()
        return Response({'message': 'Email verified successfully.'}, status=status.HTTP_200_OK)
    except User.DoesNotExist:
        return Response({'error': 'Invalid OTP or email.'}, status=status.HTTP_400_BAD_REQUEST)



@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    serializer = UserRegistrationSerializer(data=request.data)  
    if serializer.is_valid():

        # Create user manually because we need to add extra fields like is_customer and otp
        email = serializer.validated_data.get('email', '').strip()
        user = User.objects.create_user(
            email=email,
            password=serializer.validated_data.get('password'),
            first_name=serializer.validated_data.get('first_name'),
            last_name=serializer.validated_data.get('last_name'),
            is_active=True,   # ✅ guarantee active
            is_customer=True,
        )

        # Generate and save OTP
        otp = random.randint(100000, 999999)
        user.otp = str(otp)
        user.is_verified = True  # Auto-verify for now since there's no OTP UI yet
        user.save()

        # Send OTP via email (Try-catch to prevent failure if SMTP is down)
        try:
            send_mail(
                subject="Your OTP Verification Code",
                message=f"Your OTP is {otp}",
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[user.email],
                fail_silently=False
            )
        except Exception as e:
            print(f"Failed to send email: {e}")
            # We don't return error here so the registration can complete
        
        # Generate JWT tokens
        refresh = RefreshToken.for_user(user)

        return Response({
            "status_code": 6000,
            "message": "Registration successful. OTP sent to your email.",
            "refresh": str(refresh),
            "access": str(refresh.access_token),
        })
    else:
        return Response({
            "status_code": 6002,
            "message": "Registration failed.",
            "errors": serializer.errors
        })
    
@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    email = request.data.get('email', '').strip()
    password = request.data.get('password')
    print(f"DEBUG: Login attempt for email: '{email}'")

    user = authenticate(username=email,password=password)
    print(f"DEBUG: Authenticate returned: {user}")

    if user:
        refresh = RefreshToken.for_user(user)

        response_data = {
            "status_code" : 6001,
            "refresh" : str(refresh),
            "access" : str(refresh.access_token),
            "message" : "The login is ocuured successfully"

        }
        return Response(response_data)
    else:
        response_data = {
            "status_code" : 6002,
            "message" : "The login is failed"
        }
        return Response(response_data)
    
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout(request):
    try:
        refresh_token = request.data["refresh"]
        token = RefreshToken(refresh_token)
        token.blacklist()
        
        response_data = {
            "status_code" : 6000,
            "message" : "The user is logout"
        }
        return Response(response_data)
    except Exception:
        response_data = {
            "status_code" : 6002,
            "message" : "The user is not logout"
        }
        return Response(response_data)
    

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def profile_view(request):
    try:
        context = {
            "request" : request
        }
        serializer = UserSerializer(request.user,context=context)
        response_data = {
            "status_code": 6000,
            "data": serializer.data,
            "message": "Profile retrieved successfully"
        }
        return Response(response_data)
    except Exception as e:
        response_data = {
            "status_code": 6001,
            "message": f"Failed to retrieve profile: {str(e)}"
        }
        return Response(response_data)


@api_view(['POST', 'PATCH'])
@permission_classes([IsAuthenticated])
def profile_update(request):
    try:
        user = request.user  # ✅ get the logged-in user

        # ✅ pass the instance for update
        serializer = UserSerializer(
            user,
            data=request.data,
            context={"request": request},
            partial=True   # allows partial updates (e.g. just image)
        )

        if serializer.is_valid():
            serializer.save()
            response_data = {
                "status_code": 6000,
                "data": serializer.data,
                "message": "Profile updated successfully"
            }
            return Response(response_data)
        else:
            response_data = {
                "status_code": 6001,
                "message": "Validation failed",
                "errors": serializer.errors
            }
            return Response(response_data)

    except Exception as e:
        response_data = {
            "status_code": 6002,
            "message": f"Failed to update profile: {str(e)}"
        }
        return Response(response_data)

    