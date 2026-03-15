import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Principal "mo:core/Principal";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";

actor {
  include MixinStorage();

  // Authorization system state
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile Management
  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Bundle and Video Types
  module Bundle {
    public type Index = Nat;
    public type Id = Text;

    public type Public = {
      id : Id;
      title : Text;
      description : Text;
      owner : Principal;
      createdAt : Time.Time;
      isPublic : Bool;
      videoIds : [Video.Id];
      tags : [Text];
      videos : [Video.Public];
    };

    public func compare(bundle1 : Public, bundle2 : Public) : Order.Order {
      Text.compare(bundle1.id, bundle2.id);
    };
  };

  module Video {
    public type Id = Text;
    public type Index = Nat;

    public type Public = {
      id : Id;
      title : Text;
      description : Text;
      url : ?Text;
      blob : ?Storage.ExternalBlob;
      thumbnail : ?Storage.ExternalBlob;
      bundleId : Text;
      addedAt : Time.Time;
      orderIndex : Nat;
    };

    public func compare(video1 : Public, video2 : Public) : Order.Order {
      Text.compare(video1.id, video2.id);
    };
  };

  let bundles = Map.empty<Bundle.Id, Bundle.Public>();
  let videos = Map.empty<Video.Id, Video.Public>();

  func getCallerIfAuthorized(caller : Principal, owner : Principal) {
    if (not AccessControl.hasPermission(accessControlState, caller, #user) or caller != owner) {
      Runtime.trap("Unauthorized: Only the owner can perform this action");
    };
  };

  func updateBundle(bundleId : Bundle.Id, caller : Principal, updateFunc : Bundle.Public -> Bundle.Public) {
    switch (bundles.get(bundleId)) {
      case (null) { Runtime.trap("Bundle does not exist") };
      case (?existingBundle) {
        getCallerIfAuthorized(caller, existingBundle.owner);
        let updatedBundle = updateFunc(existingBundle);
        bundles.add(bundleId, updatedBundle);
      };
    };
  };

  func canAccessBundle(caller : Principal, bundle : Bundle.Public) : Bool {
    bundle.isPublic or caller == bundle.owner or AccessControl.isAdmin(accessControlState, caller);
  };

  public shared ({ caller }) func createBundle(id : Bundle.Id, title : Text, description : Text, isPublic : Bool, tags : [Text]) : async Bundle.Public {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create bundles");
    };

    if (bundles.containsKey(id)) {
      Runtime.trap("Bundle already exists");
    };

    let newBundle : Bundle.Public = {
      id;
      title;
      description;
      owner = caller;
      createdAt = Time.now();
      isPublic;
      videoIds = [];
      tags;
      videos = [];
    };

    bundles.add(id, newBundle);
    newBundle;
  };

  public shared ({ caller }) func updateBundleDetails(id : Bundle.Id, title : Text, description : Text, isPublic : Bool, tags : [Text]) : async Bundle.Public {
    updateBundle(id, caller, func(existingBundle) {
      {
        existingBundle with
        title;
        description;
        isPublic;
        tags;
      };
    });
    switch (bundles.get(id)) {
      case (null) { Runtime.trap("Bundle does not exist") };
      case (?bundle) { bundle };
    };
  };

  public shared ({ caller }) func deleteBundle(id : Bundle.Id) : async () {
    switch (bundles.get(id)) {
      case (null) { Runtime.trap("Bundle does not exist") };
      case (?bundle) {
        getCallerIfAuthorized(caller, bundle.owner);

        // Delete all videos in the bundle
        for (videoId in bundle.videoIds.vals()) {
          videos.remove(videoId);
        };

        bundles.remove(id);
      };
    };
  };

  public query ({ caller }) func getBundle(id : Bundle.Id) : async Bundle.Public {
    switch (bundles.get(id)) {
      case (null) { Runtime.trap("Bundle does not exist") };
      case (?bundle) {
        if (not canAccessBundle(caller, bundle)) {
          Runtime.trap("Unauthorized: Cannot access this private bundle");
        };
        bundle;
      };
    };
  };

  public shared ({ caller }) func addVideo(
    bundleId : Bundle.Id,
    videoId : Video.Id,
    title : Text,
    description : Text,
    url : ?Text,
    blob : ?Storage.ExternalBlob,
    thumbnail : ?Storage.ExternalBlob,
    orderIndex : Nat
  ) : async Video.Public {
    updateBundle(bundleId, caller, func(existingBundle) {
      if (videos.containsKey(videoId)) {
        Runtime.trap("Video already exists");
      };

      let newVideo : Video.Public = {
        id = videoId;
        title;
        description;
        url;
        blob;
        thumbnail;
        bundleId;
        addedAt = Time.now();
        orderIndex;
      };

      videos.add(videoId, newVideo);

      let videoList = List.fromArray(existingBundle.videoIds);
      videoList.add(videoId);

      {
        existingBundle with
        videoIds = videoList.toArray();
      };
    });

    switch (videos.get(videoId)) {
      case (null) { Runtime.trap("Video does not exist") };
      case (?video) { video };
    };
  };

  public shared ({ caller }) func removeVideo(bundleId : Bundle.Id, videoId : Video.Id) : async () {
    updateBundle(bundleId, caller, func(existingBundle) {
      if (not existingBundle.videoIds.any(func(id) { id == videoId })) {
        Runtime.trap("Video not found in bundle");
      };

      videos.remove(videoId);

      {
        existingBundle with
        videoIds = existingBundle.videoIds.filter(func(id : Text) : Bool { id != videoId });
      };
    });
  };

  public shared ({ caller }) func reorderVideos(bundleId : Bundle.Id, videoIds : [Video.Id]) : async () {
    updateBundle(bundleId, caller, func(existingBundle) {
      // Verify all video IDs are valid and belong to this bundle
      for (videoId in videoIds.vals()) {
        switch (videos.get(videoId)) {
          case (null) { Runtime.trap("Video does not exist: " # videoId) };
          case (?video) {
            if (video.bundleId != bundleId) {
              Runtime.trap("Video does not belong to this bundle: " # videoId);
            };
          };
        };
      };

      // Update order indices
      var index = 0;
      for (videoId in videoIds.vals()) {
        switch (videos.get(videoId)) {
          case (null) {};
          case (?video) {
            videos.add(videoId, { video with orderIndex = index });
            index += 1;
          };
        };
      };

      {
        existingBundle with
        videoIds = videoIds;
      };
    });
  };

  public query ({ caller }) func getVideo(id : Video.Id) : async Video.Public {
    switch (videos.get(id)) {
      case (null) { Runtime.trap("Video does not exist") };
      case (?video) {
        // Check if caller can access the bundle containing this video
        switch (bundles.get(video.bundleId)) {
          case (null) { Runtime.trap("Bundle does not exist") };
          case (?bundle) {
            if (not canAccessBundle(caller, bundle)) {
              Runtime.trap("Unauthorized: Cannot access video from private bundle");
            };
            video;
          };
        };
      };
    };
  };

  public query ({ caller }) func listPublicBundles() : async [Bundle.Public] {
    bundles.values().toArray().filter(func(bundle) { bundle.isPublic });
  };

  public query ({ caller }) func listBundlesByOwner(ownerId : Principal) : async [Bundle.Public] {
    // Only allow viewing own bundles or if admin
    if (caller != ownerId and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own bundles");
    };
    bundles.values().toArray().filter(func(bundle) { bundle.owner == ownerId });
  };

  public query ({ caller }) func searchBundlesByTerm(searchTerm : Text) : async [Bundle.Public] {
    switch (Text.compare(searchTerm, "")) {
      case (#equal) { return [] };
      case (#less or #greater) {
        bundles.values().toArray().filter(
          func(bundle) {
            canAccessBundle(caller, bundle) and (bundle.title.contains(#text searchTerm) or bundle.description.contains(#text searchTerm))
          }
        );
      };
    };
  };

  public query ({ caller }) func searchVideosByTitle(searchTerm : Text) : async [Video.Public] {
    switch (Text.compare(searchTerm, "")) {
      case (#equal) { return [] };
      case (#less or #greater) {
        videos.values().toArray().filter(
          func(video) {
            video.title.contains(#text searchTerm) and (
              switch (bundles.get(video.bundleId)) {
                case (null) { false };
                case (?bundle) { canAccessBundle(caller, bundle) };
              }
            )
          }
        );
      };
    };
  };
};
