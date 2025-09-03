<nav class="navbar navbar-expand-lg"> 
  <div class="container-fluid"> 
    <a href="{{ url('/') }}" class="navbar-brand"> 
      <img src="{{ asset('assets/img/logo.png') }}" alt="Teramedik" class="img-fluid" width="100"> 
    </a> 
    <div class="justify-content-center"> 
      <ul class="navbar-nav gap-5"> 
        <li class="nav-item" id="nav-auth-area"> 
          {{-- akan di-handle oleh JS --}} 
          <a href="/login" class="btn btn-primary" id="btn-login">Login</a> 
          <button class="btn btn-danger" id="btn-logout" style="display:none">Logout</button> 
        </li> 
      </ul> 
    </div> 
  </div> 
</nav>